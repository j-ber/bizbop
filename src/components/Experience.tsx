"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { z } from "zod";
import { postJson } from "@/components/api";
import { RequestForm } from "@/components/buyer/RequestForm";
import { BundleReview } from "@/components/bundle/BundleReview";
import { GapPanel } from "@/components/bundle/GapPanel";
import {
  centsToInput,
  formatCents,
  formatDate,
  formatDay,
  formatRetrieved,
  formatTime,
  hostOf,
} from "@/components/format";
import { type AccountId, accounts } from "@/components/accounts";
import { businessView } from "@/components/business";
import { GoalTool, PartnerResearch, RecoveryOptions } from "@/components/merchant/AgentDesk";
import { BusinessHome, type TermsDraft } from "@/components/merchant/BusinessHome";
import { clearSeen, deskView, leadView, markSeen, partnerMessages, readSeen } from "@/components/desk";
import { AppShell } from "@/components/shell/AppShell";
import type { ArtName } from "@/components/shared/illustrations";
import { useWorkspace } from "@/components/workspace";
import { Storefront } from "@/components/storefront/Storefront";
import type {
  BriefFields,
  GapView,
  GoalPreviewView,
  PartnerView,
  ItemView,
  ParseView,
  ResearchView,
  ReviewView,
} from "@/components/view";
import { previewGoal, sellerDecision } from "@/lib/agent";
import { discoveryFor, offersFor, plan } from "@/lib/bundle";
import { cancelScout, dismissLead, resetScout, savedLead, scoutPartners } from "@/lib/scout";
import {
  type Brief,
  type BundleEvent,
  type Plan,
  type ShopId,
  type Workspace,
  parseBriefFields,
  parseMoney,
} from "@/lib/contracts";
import { austinToday, sampleBrief, shops } from "@/lib/fixtures";

// Every price, total, status and approval on screen comes from src/lib. This file only
// chooses which screen is showing, turns engine output into display text, and sends events.

type BuyerStep = "storefront" | "request" | "result";

const artFor: Record<string, ArtName> = { cake12: "cake", garden: "garden", petite: "petite" };
const HANDOFF_BY = "10:30 am";
const AREA = "East Austin";

const emptyFields: BriefFields = {
  guests: "",
  budget: "",
  date: "",
  pickupTime: "",
  area: "",
  wantsCake: true,
  wantsFlowers: true,
  fulfillment: "pickup",
};

const fieldProblems: Record<string, string> = {
  guests: "Enter the number of guests as a whole number above zero.",
  budgetCents: "Enter your budget before tax in dollars, like 100 or 87.99.",
  date: "Choose a pickup date.",
  pickupTime: "Choose a pickup time.",
  area: "Enter the pickup area.",
  fulfillment: "Choose pickup or delivery.",
  wantsCake: "Say whether you want a cake.",
  wantsFlowers: "Say whether you want flowers.",
};

const gapHeadlines: Record<NonNullable<Plan["gap"]>, string> = {
  flowers: "Flowers are not available for this pickup",
  cake: "The cake is not available for this request",
  budget: "No cake and bouquet pair fits this budget",
  pickup: "This pickup cannot be met",
};

// Shapes of the two route replies, checked at the HTTP boundary before anything is shown.
const briefReply = z.object({
  fields: z.object({
    guests: z.number().nullable(),
    budgetCents: z.number().nullable(),
    date: z.string().nullable(),
    pickupTime: z.string().nullable(),
    area: z.string().nullable(),
    wantsCake: z.boolean().nullable(),
    wantsFlowers: z.boolean().nullable(),
    fulfillment: z.enum(["pickup", "delivery"]).nullable(),
  }),
  question: z.string().nullable(),
});

const discoverReply = z.object({
  leads: z.array(
    z.object({
      name: z.string(),
      url: z.string(),
      retrievedAt: z.string(),
      basis: z.enum(["extract", "search"]),
      excerpt: z.string().nullable(),
      observedPriceCents: z.number().nullable(),
      fit: z.enum(["check", "conflict"]),
      reason: z.string(),
    }),
  ),
  state: z.enum(["review", "empty", "manual", "partial", "unverified"]).optional(),
});

// How much of the evidence was actually checked, in the server's own terms.
const researchNotes: Record<string, string | null> = {
  review: null,
  empty: null,
  partial: "Some pages had no sentence that supports a price or a pickup rule.",
  manual: "Claude could not read these pages just now, so nothing here is verified. Open each source yourself.",
  unverified: "The pages could not be opened, so these are search links only.",
};

type ParsedFields = z.infer<typeof briefReply>["fields"];

// Unknown facts from Claude stay unknown. A null becomes an empty field or an unanswered
// choice that the buyer must fill in before confirming. Nothing is assumed.
function fieldsFromParse(parsed: ParsedFields): BriefFields {
  return {
    guests: parsed.guests === null ? "" : String(parsed.guests),
    budget: parsed.budgetCents === null ? "" : centsToInput(parsed.budgetCents),
    date: parsed.date ?? "",
    pickupTime: parsed.pickupTime ?? "",
    area: parsed.area ?? "",
    wantsCake: parsed.wantsCake,
    wantsFlowers: parsed.wantsFlowers,
    fulfillment: parsed.fulfillment ?? "",
  };
}

function fieldsFromBrief(brief: Brief): BriefFields {
  return {
    guests: String(brief.guests),
    budget: centsToInput(brief.budgetCents),
    date: brief.date,
    pickupTime: brief.pickupTime,
    area: brief.area,
    wantsCake: brief.wantsCake,
    wantsFlowers: brief.wantsFlowers,
    fulfillment: brief.fulfillment,
  };
}

function exampleTextFor(brief: Brief): string {
  return `Birthday for ${brief.guests} in ${brief.area} on ${formatDate(brief.date)}. Cake and a bouquet, up to ${formatCents(brief.budgetCents)} before tax. I can pick up at ${formatTime(brief.pickupTime)}.`;
}

type BuyerOffer = ReturnType<typeof offersFor>[number];

function itemView(offer: BuyerOffer): ItemView {
  return {
    id: offer.id,
    art: artFor[offer.id] ?? "cake",
    shop: shops[offer.shopId],
    name: offer.name,
    price: formatCents(offer.priceCents),
    quantity: offer.serves === null ? "1 bouquet" : "1 cake",
  };
}

// The engine's reasons can mention a shop's terms. The customer sees neutral wording.
const buyerWording: Record<string, string> = {
  "Only Petite meets the florist’s terms.": "The Petite bouquet is the one available for this order.",
  "No bouquet fits the shop's terms.": "No bouquet is available for this request.",
};
const forBuyer = (reasons: string[]) => reasons.map((r) => buyerWording[r] ?? r);

function reviewView(workspace: Workspace, current: Plan): ReviewView | null {
  const { brief } = workspace;
  if (!brief || current.subtotalCents === null || current.remainingCents === null) return null;
  if (current.status !== "proposed" && current.status !== "pending" && current.status !== "ready") return null;

  const visible = offersFor(workspace, "buyer");
  const items = current.offerIds
    .map((id) => visible.find((offer) => offer.id === id))
    .filter((offer): offer is BuyerOffer => offer !== undefined)
    .map(itemView);

  return {
    status: current.status,
    proposal: {
      items,
      total: `${formatCents(current.subtotalCents)} before tax`,
      budgetNote:
        current.remainingCents === 0 ? "exactly on budget" : `${formatCents(current.remainingCents)} under budget`,
      pickup: {
        day: formatDay(brief.date),
        time: formatTime(brief.pickupTime),
        place: `${shops.bakery}, ${brief.area}`,
        handoff: `${shops.florist} brings the flowers to the bakery by ${HANDOFF_BY}.`,
      },
    },
    changeNote:
      current.reasons.length > 0
        ? `${forBuyer(current.reasons).join(" ")} New total ${formatCents(current.subtotalCents)}.`
        : null,
    decisions: (["bakery", "florist"] as const).map((shop) => ({
      shop: shops[shop],
      approved: workspace.approvals[shop] === workspace.revision,
    })),
    budget: centsToInput(brief.budgetCents),
  };
}

function gapView(workspace: Workspace, current: Plan, canResearch: boolean): GapView {
  const { brief } = workspace;
  const kept = offersFor(workspace, "buyer").find((offer) => offer.id === current.previewOfferIds[0]);
  const missing = current.gap === "cake" ? "a cake" : "flowers";
  return {
    headline: current.gap ? gapHeadlines[current.gap] : "This bundle cannot be completed",
    reasons: forBuyer(current.reasons),
    kept: kept ? itemView(kept) : null,
    allowance:
      current.allowanceCents === null || !brief
        ? null
        : `${formatCents(current.allowanceCents)} left for ${missing} within your ${formatCents(brief.budgetCents)} budget`,
    canResearch,
  };
}

// Reply from POST /api/agent with action "goal". Checked before anything is shown.
const goalReply = z.union([
  z.object({ event: z.null(), question: z.string(), revision: z.number() }),
  z.object({
    question: z.null(),
    event: z.object({ type: z.literal("setGoal"), minContributionCents: z.number().int().nonnegative(), revision: z.number() }),
    before: z.object({ summary: z.string(), action: z.string() }),
    after: z.object({ summary: z.string(), action: z.string() }),
  }),
]);

const parseIdle: ParseView = { available: true, state: "idle", message: null, question: null };

const DEFER_KEY = "bizbop.austin.deferred.v1";

function readDeferred(account: AccountId): number | null {
  try {
    const raw = JSON.parse(localStorage.getItem(DEFER_KEY) ?? "{}") as Record<string, number>;
    return typeof raw[account] === "number" ? raw[account] : null;
  } catch {
    return null;
  }
}

function writeDeferred(account: AccountId, revision: number | null) {
  try {
    const raw = JSON.parse(localStorage.getItem(DEFER_KEY) ?? "{}") as Record<string, number | null>;
    raw[account] = revision;
    localStorage.setItem(DEFER_KEY, JSON.stringify(raw));
  } catch {
    /* session only */
  }
}

export function Experience({ account }: { account: AccountId }) {
  const [today] = useState(() => austinToday());
  const ws = useWorkspace(account, today);
  const { workspace, loaded, persistent, recovered } = ws;
  const role = account;
  const [deferredAt, setDeferredAt] = useState<number | null>(null);
  const [step, setStep] = useState<BuyerStep>("storefront");
  const [cakeOnly, setCakeOnly] = useState(false);
  const [text, setText] = useState("");
  const [fields, setFields] = useState<BriefFields>(emptyFields);
  const [formProblems, setFormProblems] = useState<string[]>([]);
  const [budgetError, setBudgetError] = useState<string | null>(null);
  const [shopProblem, setShopProblem] = useState<string | null>(null);
  const [parse, setParse] = useState<ParseView>(parseIdle);
  const [research, setResearch] = useState<ResearchView>({ state: "idle" });
  const [goal, setGoal] = useState<GoalPreviewView>({ state: "idle", message: null });
  const [pendingGoal, setPendingGoal] = useState<{ cents: number; revision: number } | null>(null);
  const [partner, setPartner] = useState<PartnerView>({ state: "idle" });
  const [deskSeen, setDeskSeen] = useState<string | null>(null);
  const goalCall = useRef<AbortController | null>(null);

  const current = useMemo(() => plan(workspace, today), [workspace, today]);
  const example = useMemo(() => sampleBrief(today), [today]);
  const query = useMemo(() => discoveryFor(workspace, today), [workspace, today]);

  const main = useRef<HTMLElement>(null);
  const shownScreen = useRef("storefront");
  const parseCall = useRef<AbortController | null>(null);
  const researchCall = useRef<AbortController | null>(null);

  // On first load, reopen a confirmed request. Later, follow changes from other windows:
  // a reset elsewhere returns the customer to the shop.
  const opened = useRef(false);
  useEffect(() => {
    if (!loaded) return;
    if (!opened.current) {
      opened.current = true;
      setDeferredAt(readDeferred(account));
      if (workspace.brief) {
        setFields(fieldsFromBrief(workspace.brief));
        setStep("result");
      }
      return;
    }
    if (!workspace.brief) setStep((s) => (s === "result" ? "storefront" : s));
  }, [loaded, workspace.brief, account]);

  // A new revision makes earlier research stale, including a reply still in flight.
  useEffect(() => {
    researchCall.current?.abort();
    researchCall.current = null;
    setResearch({ state: "idle" });
    setBudgetError(null);
    setShopProblem(null);
    goalCall.current?.abort();
    goalCall.current = null;
    setGoal({ state: "idle", message: null });
    setPendingGoal(null);
    cancelScout();
    setPartner({ state: "idle" });
  }, [workspace.revision]);

  // Opening the florist desk shows what changed since the last visit, then marks it seen.
  // A saved partner lead is read back without spending a new search.
  useEffect(() => {
    if (!loaded || role !== "florist") return;
    setDeskSeen(readSeen());
    markSeen(new Date().toISOString());
    const lead = savedLead(workspace);
    if (lead) setPartner({ state: "lead", lead: leadView(lead, workspace) });
    // Only on entering the role or a new revision.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded, role, workspace.revision]);

  const dispatch = (event: BundleEvent) => ws.dispatch(event);

  // Any edit, example, confirmation or screen change makes an in-flight parse stale.
  const cancelParse = () => {
    parseCall.current?.abort();
    parseCall.current = null;
    setParse(parseIdle);
  };

  const confirmDetails = () => {
    cancelParse();
    // An unanswered choice is passed through as null so the contract's own validation rejects it.
    const result = parseBriefFields({
      ...fields,
      fulfillment: fields.fulfillment === "" ? null : fields.fulfillment,
    } as Parameters<typeof parseBriefFields>[0]);
    if (!result.success) {
      const problems = result.error.issues.map((issue) => fieldProblems[String(issue.path[0])] ?? "Check the details.");
      setFormProblems([...new Set(problems)]);
      return;
    }
    setFormProblems([]);
    setCakeOnly(false);
    dispatch({ type: "confirm", brief: result.data });
    setStep("result");
  };

  const changeBudget = (budget: string) => {
    const { brief } = workspace;
    const budgetCents = parseMoney(budget);
    if (!brief || budgetCents === null || budgetCents <= 0) {
      setBudgetError(fieldProblems.budgetCents ?? "Check the budget.");
      return;
    }
    setBudgetError(null);
    setFields((before) => ({ ...before, budget: centsToInput(budgetCents) }));
    dispatch({ type: "confirm", brief: { ...brief, budgetCents } });
  };

  const saveTerms = (shop: ShopId, offerId: string, draft: TermsDraft) => {
    const floorCents = parseMoney(draft.minimum);
    const units = /^\d+$/.test(draft.units.trim()) ? Number(draft.units.trim()) : Number.NaN;
    const costText = draft.cost.trim();
    const cost = costText === "" ? null : parseMoney(costText);
    if (!Number.isSafeInteger(units) || floorCents === null || floorCents <= 0 || (costText !== "" && cost === null)) {
      setShopProblem("Enter whole units, a minimum payout and an optional cost in dollars, like 28 or 27.50.");
      return;
    }
    const offer = workspace.offers.find((candidate) => candidate.id === offerId && candidate.shopId === shop);
    if (!offer) return;
    setShopProblem(null);
    const result = dispatch({
      type: "updateOffer",
      shopId: shop,
      offerId: offer.id,
      patch: { available: units, floorCents, handoffConfirmed: draft.handoff, variableCostCents: cost },
      revision: workspace.revision,
    });
    if (result === "unchanged") setShopProblem("No changes to save.");
  };

  const runParse = async () => {
    parseCall.current?.abort();
    const controller = new AbortController();
    parseCall.current = controller;
    setParse({ ...parseIdle, state: "loading" });
    const reply = await postJson(
      "/api/brief",
      { text: text.trim().slice(0, 2000), today },
      {
        validate: (raw) => {
          const result = briefReply.safeParse(raw);
          return result.success ? result.data : null;
        },
        timeoutMs: 12000,
        signal: controller.signal,
      },
    );
    if (parseCall.current !== controller) return;
    parseCall.current = null;
    if (!reply.ok) {
      setParse({ ...parseIdle, state: "error", message: reply.message });
      return;
    }
    setFields(fieldsFromParse(reply.data.fields));
    setFormProblems([]);
    setParse({ ...parseIdle, question: reply.data.question });
  };

  const runResearch = async () => {
    if (!query) return;
    researchCall.current?.abort();
    const controller = new AbortController();
    researchCall.current = controller;
    setResearch({ state: "loading" });
    const reply = await postJson("/api/discover", query, {
      validate: (raw) => {
        const result = discoverReply.safeParse(raw);
        return result.success ? result.data : null;
      },
      timeoutMs: 20000,
      signal: controller.signal,
    });
    // Superseded by an edit, a reset or a newer search: drop the reply.
    if (researchCall.current !== controller) return;
    researchCall.current = null;
    if (!reply.ok) {
      setResearch({ state: "error", message: `${reply.message} Your request is unchanged.` });
      return;
    }
    setResearch({
      state: "results",
      note: researchNotes[reply.data.state ?? "review"] ?? null,
      leads: reply.data.leads
        .filter((lead) => lead.url.startsWith("https://"))
        .map((lead) => ({
          name: lead.name,
          url: lead.url,
          host: hostOf(lead.url),
          basis: lead.basis === "extract" ? "Read from the shop's page" : "Search result only, not verified",
          excerpt: lead.excerpt,
          price: lead.observedPriceCents === null ? null : formatCents(lead.observedPriceCents),
          retrieved: formatRetrieved(lead.retrievedAt),
          conflict: lead.fit === "conflict",
          reason: lead.reason,
        })),
    });
  };

  const showGoalPreview = (cents: number, before: string, after: string) => {
    setPendingGoal({ cents, revision: workspace.revision });
    setGoal({ state: "preview", message: null, amount: formatCents(cents), before, after });
  };

  const askGoal = async (words: string) => {
    goalCall.current?.abort();
    const controller = new AbortController();
    goalCall.current = controller;
    setGoal({ state: "loading", message: null });
    const reply = await postJson(
      "/api/agent",
      { action: "goal", workspace, text: words.slice(0, 500) },
      {
        validate: (raw) => {
          const result = goalReply.safeParse(raw);
          return result.success ? result.data : null;
        },
        timeoutMs: 15000,
        signal: controller.signal,
      },
    );
    if (goalCall.current !== controller) return;
    goalCall.current = null;
    if (!reply.ok) {
      setGoal({ state: "error", message: `${reply.message} Set the amount directly below instead.` });
      return;
    }
    if (reply.data.event === null) {
      setGoal({ state: "idle", message: reply.data.question });
      return;
    }
    if (reply.data.event.revision !== workspace.revision) return;
    showGoalPreview(reply.data.event.minContributionCents, reply.data.before.summary, reply.data.after.summary);
  };

  const manualGoal = (amount: string) => {
    const cents = parseMoney(amount);
    if (cents === null) {
      setGoal({ state: "error", message: "Enter dollars kept per bouquet, like 11 or 10.50." });
      return;
    }
    const preview = previewGoal(workspace, cents, today);
    showGoalPreview(cents, preview.before.summary, preview.after.summary);
  };

  const confirmGoal = () => {
    if (!pendingGoal || pendingGoal.revision !== workspace.revision) {
      setGoal({ state: "idle", message: "The request changed. Check the goal again." });
      return;
    }
    dispatch({ type: "setGoal", minContributionCents: pendingGoal.cents, revision: workspace.revision });
    setPendingGoal(null);
    setGoal({ state: "idle", message: null });
  };

  const verifyCost = (offerId: string) => {
    const offer = workspace.offers.find((o) => o.id === offerId && o.shopId === "florist");
    const option = sellerDecision(workspace, today).alternatives.find((o) => o.offerId === offerId && o.kind === "verify_cost");
    if (!offer || offer.variableCostCents === null || !option) return;
    const cost = offer.variableCostCents - option.differenceCents;
    if (!window.confirm(`Only continue if you have confirmed the ${offer.name} now costs ${formatCents(cost)} or less, including the handoff. Update your cost?`)) {
      return;
    }
    dispatch({ type: "updateOffer", shopId: "florist", offerId: offer.id, patch: { variableCostCents: cost }, revision: workspace.revision });
  };

  const findPartner = async () => {
    setPartner({ state: "loading" });
    const reply = await scoutPartners(workspace);
    if (reply.state === "stale") return;
    if (reply.state === "review" && reply.lead) {
      setPartner({ state: "lead", lead: leadView(reply.lead, workspace) });
      return;
    }
    const links = "links" in reply && reply.links ? reply.links : [];
    setPartner({ state: "message", message: partnerMessages[reply.state] ?? partnerMessages.unavailable!, links });
  };

  const dismissPartner = () => {
    if (partner.state !== "lead") return;
    dismissLead(workspace, partner.lead.host);
    setPartner({ state: "idle" });
  };

  const reset = () => {
    if (!window.confirm("Reset the sample data? This clears the request, both shops' decisions and the history for every account in this browser.")) {
      return;
    }
    parseCall.current?.abort();
    parseCall.current = null;
    researchCall.current?.abort();
    researchCall.current = null;
    ws.resetAll();
    resetScout();
    clearSeen();
    try {
      localStorage.removeItem(DEFER_KEY);
    } catch {
      /* session only */
    }
    setDeferredAt(null);
    setDeskSeen(null);
    setText("");
    setFields(emptyFields);
    setFormProblems([]);
    setParse(parseIdle);
    setResearch({ state: "idle" });
    setCakeOnly(false);
    setStep("storefront");
  };

  const go = (next: BuyerStep) => {
    cancelParse();
    setCakeOnly(false);
    setStep(next);
  };

  const cake = workspace.offers.find((offer) => offer.id === "cake12");
  const desk = useMemo(
    () => (role === "florist" ? deskView(workspace, today, deskSeen, partner.state === "lead") : null),
    [role, workspace, today, deskSeen, partner.state],
  );
  const home = useMemo(
    () => (role === "buyer" ? null : businessView(workspace, today, role, partner.state === "lead")),
    [role, workspace, today, partner.state],
  );
  const review = reviewView(workspace, current);
  // A confirmed request the engine cannot plan for goes back to the form with its reasons.
  const needsEdit = step === "result" && current.status === "edit";
  const showForm = step === "request" || needsEdit;
  const screen = role !== "buyer" ? "shop" : step === "storefront" ? "storefront" : showForm ? "form" : review ? "review" : "gap";
  const deferred = deferredAt !== null && deferredAt === workspace.revision;

  // Move focus to the new heading whenever the buyer's screen changes.
  useEffect(() => {
    const before = shownScreen.current;
    shownScreen.current = screen;
    if (before === screen || before === "shop" || screen === "shop") return;
    main.current?.querySelector<HTMLElement>("h1")?.focus();
  }, [screen]);

  const notes = [
    !persistent ? "This browser is not saving changes, so a reload starts over." : "",
    recovered ? "Saved data could not be read and was replaced with a fresh start." : "",
    ws.synced ?? "",
  ].filter(Boolean);

  return (
    <AppShell account={accounts[account]} onReset={reset} attention={home?.attention ?? 0}>
      {notes.length ? (
        <p className="sync-note" role="status">
          {notes.join(" ")}
        </p>
      ) : null}
      <main id="main" ref={main} className={role === "buyer" ? "stage" : "stage stage--wide"}>
        {role === "buyer" && step === "storefront" ? (
          <Storefront
            shop={shops.bakery}
            area={AREA}
            item={cake?.serves ? `Birthday cake for ${cake.serves}` : "Birthday cake"}
            price={cake ? formatCents(cake.priceCents) : ""}
            cakeOnly={cakeOnly}
            resume={workspace.brief !== null}
            onAddFlowers={() => go(workspace.brief ? "result" : "request")}
            onKeepCakeOnly={() => setCakeOnly(true)}
          />
        ) : null}

        {role === "buyer" && showForm ? (
          <RequestForm
            text={text}
            fields={fields}
            exampleText={exampleTextFor(example)}
            confirmLabel="Confirm details"
            parse={parse}
            problems={formProblems.length > 0 ? formProblems : needsEdit ? forBuyer(current.reasons) : []}
            onText={(value) => {
              cancelParse();
              setText(value);
            }}
            onFields={(value) => {
              cancelParse();
              setFields(value);
            }}
            onUseExample={() => {
              cancelParse();
              setText(exampleTextFor(example));
              setFields(fieldsFromBrief(example));
              setFormProblems([]);
            }}
            onParse={runParse}
            onConfirm={confirmDetails}
            onBack={() => go("storefront")}
          />
        ) : null}

        {role === "buyer" && step === "result" && review ? (
          <BundleReview
            view={review}
            notice={null}
            locked={null}
            budgetError={budgetError}
            onEdit={() => go("request")}
            onRequest={() => dispatch({ type: "request", revision: workspace.revision })}
            onBudget={changeBudget}
          />
        ) : null}

        {role === "buyer" && step === "result" && current.status === "blocked" ? (
          <GapPanel
            view={gapView(workspace, current, query !== null)}
            research={research}
            onResearch={runResearch}
            onEdit={() => go("request")}
          />
        ) : null}

        {!loaded && role !== "buyer" ? <p className="hint" role="status">Loading your workspace…</p> : null}

        {loaded && home && role !== "buyer" ? (
          <BusinessHome
            view={home}
            person={accounts[account].person}
            problem={shopProblem}
            deferred={deferred}
            onApprove={() => dispatch({ type: "approve", shopId: role, revision: workspace.revision })}
            onDecline={() => {
              if (window.confirm("Decline this request? Your items will stay out of this customer's proposals.")) {
                dispatch({ type: "decline", shopId: role, revision: workspace.revision });
              }
            }}
            onDefer={(on) => {
              const value = on ? workspace.revision : null;
              writeDeferred(account, value);
              setDeferredAt(value);
            }}
            onSaveTerms={(offerId, draft) => saveTerms(role, offerId, draft)}
            goalTool={
              desk ? (
                <GoalTool
                  key={`goal-${workspace.revision}`}
                  view={desk}
                  goal={goal}
                  onAskGoal={askGoal}
                  onConfirmGoal={confirmGoal}
                  onCancelGoal={() => {
                    setPendingGoal(null);
                    setGoal({ state: "idle", message: null });
                  }}
                  onManualGoal={manualGoal}
                />
              ) : undefined
            }
            recovery={desk ? <RecoveryOptions view={desk} onVerifyCost={verifyCost} /> : undefined}
            research={
              desk ? (
                <PartnerResearch
                  view={desk}
                  partner={partner}
                  onFindPartner={findPartner}
                  onDismissPartner={dismissPartner}
                />
              ) : undefined
            }
          />
        ) : null}
      </main>
    </AppShell>
  );
}
