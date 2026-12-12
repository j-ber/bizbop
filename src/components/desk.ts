// Adapter from the engine's seller decision to the florist's agent desk.
// Amounts, statuses and options come from src/lib. This file only words them.

import { formatCents, formatDay, formatRetrieved } from "@/components/format";
import type { AgentDeskView, DeskOptionView, LadderRung, PartnerLeadView } from "@/components/view";
import { prospectOffer, sellerDecision } from "@/lib/agent";
import { plan } from "@/lib/bundle";
import type { Workspace } from "@/lib/contracts";
import { shops } from "@/lib/fixtures";

const SEEN_KEY = "bizbop.austin.desk.v1";

export function readSeen(): string | null {
  try {
    return localStorage.getItem(SEEN_KEY);
  } catch {
    return null;
  }
}

export function markSeen(at: string) {
  try {
    localStorage.setItem(SEEN_KEY, at);
  } catch {
    /* session only */
  }
}

export function clearSeen() {
  try {
    localStorage.removeItem(SEEN_KEY);
  } catch {
    /* session only */
  }
}

type Decision = ReturnType<typeof sellerDecision>;

function economicsFor(w: Workspace, today: string, decision: Decision) {
  const item = decision.item;
  if (item && item.contributionCents !== null && item.variableCostCents !== null) {
    return {
      name: item.name,
      label: item.name,
      priceCents: item.priceCents,
      variableCostCents: item.variableCostCents,
      contributionCents: item.contributionCents,
    };
  }
  // A blocked request: show the bouquet that would be picked if the goal were not checked.
  // Same planner, never saved.
  if (decision.action === "recover") {
    const without = plan({ ...w, minContributionCents: 0 }, today);
    const offer = w.offers.find((o) => o.shopId === "florist" && without.offerIds.includes(o.id));
    if (offer && offer.variableCostCents !== null) {
      return {
        name: offer.name,
        label: offer.name,
        priceCents: offer.priceCents,
        variableCostCents: offer.variableCostCents,
        contributionCents: offer.priceCents - offer.variableCostCents,
      };
    }
  }
  if (decision.action === "prospect") {
    const offer = prospectOffer(w, today);
    if (offer && offer.variableCostCents !== null) {
      return {
        name: offer.name,
        label: `${offer.name}, if a partner orders`,
        priceCents: offer.priceCents,
        variableCostCents: offer.variableCostCents,
        contributionCents: offer.priceCents - offer.variableCostCents,
      };
    }
  }
  return null;
}

const headlines: Record<Decision["action"], string> = {
  review: `New referral from ${shops.bakery}`,
  wait: "Waiting on the others",
  ready: "Both shops approved this proposal",
  recover: "This request falls short of your goal",
  prospect: "You have free bouquets. Want more customers?",
  hold: "Nothing to act on right now",
};

function ladder(w: Workspace, status: string, hasLead: boolean): LadderRung[] {
  const reached = [
    w.brief !== null || hasLead,
    status === "pending" || status === "ready",
    status === "ready",
    false,
    false,
  ];
  const labels = ["Opportunity", "Buyer asked", "Both shops approved", "Paid sale", "Picked up"];
  const now = reached.indexOf(false);
  return labels.map((label, index) => ({
    label,
    state: reached[index] ? "done" : index === now ? "now" : "later",
  }));
}

function eventText(event: string, shopId: string | null, revision: number) {
  const who = shopId === "florist" ? "You" : shopId === "bakery" ? shops.bakery : "The buyer";
  switch (event) {
    case "confirm":
      return `The buyer confirmed new request details (version ${revision})`;
    case "request":
      return `The buyer asked both shops for version ${revision}`;
    case "approve":
      return `${who} approved version ${revision}`;
    case "decline":
      return `${who} declined. That shop sits out until reset`;
    case "updateOffer":
      return shopId === "florist" ? "You updated stock, minimum or cost" : `${who} updated its terms`;
    case "setGoal":
      return "You changed your goal. Earlier approvals were cleared";
    case "reset":
      return "Sample data was reset";
    default:
      return event;
  }
}

export function deskView(w: Workspace, today: string, seen: string | null, hasLead: boolean): AgentDeskView {
  const decision = sellerDecision(w, today);
  const current = plan(w, today);
  const money = economicsFor(w, today, decision);
  const goal = formatCents(w.minContributionCents);
  const budget = w.brief ? formatCents(w.brief.budgetCents) : null;

  let summary = decision.summary;
  if (decision.action === "recover" && money && budget) {
    summary = `At the buyer's ${budget} budget the ${money.name} leaves you ${formatCents(money.contributionCents)}, under your ${goal}. Your agent found ${decision.alternatives.length === 1 ? "one way" : `${decision.alternatives.length} ways`} it could still work.`;
  }

  const options: DeskOptionView[] = decision.alternatives.map((alt, index) => {
    const offer = w.offers.find((o) => o.id === alt.offerId)!;
    if (alt.kind === "verify_cost") {
      const cost = (offer.variableCostCents ?? 0) - alt.differenceCents;
      return {
        key: `${alt.kind}-${index}`,
        title: `Trim ${formatCents(alt.differenceCents)} from the ${offer.name}`,
        text: alt.text,
        draft: null,
        verifyOfferId: offer.id,
        verifyLabel: `I confirmed it · set cost to ${formatCents(cost)}`,
      };
    }
    const total = (w.brief?.budgetCents ?? 0) + alt.differenceCents;
    return {
      key: `${alt.kind}-${index}`,
      title: `Ask the buyer about the ${offer.name} at ${formatCents(total)}`,
      text: alt.text,
      draft: w.brief
        ? `Hi ${shops.bakery}, for the ${formatDay(w.brief.date)} birthday pickup our ${offer.name} would make the bundle ${formatCents(total)}, ${formatCents(alt.differenceCents)} over the buyer's ${budget}. Could you ask if they'd like that option? If not, we'll pass on this one. Thank you!`
        : null,
      verifyOfferId: null,
      verifyLabel: null,
    };
  });

  const free = w.offers.filter((o) => o.shopId === "florist").reduce((sum, o) => sum + o.available, 0);
  const firstDate = w.offers.find((o) => o.shopId === "florist")?.date;

  const log = [...w.activity]
    .reverse()
    .slice(0, 6)
    .map((entry, index) => ({
      key: `${entry.at}-${index}`,
      time: formatRetrieved(entry.at),
      text: eventText(entry.event, entry.shopId, entry.revision),
      fresh: seen !== null && entry.at > seen && entry.shopId !== "florist",
    }));

  return {
    shop: shops.florist,
    headline: headlines[decision.action],
    summary,
    ladder: ladder(w, current.status, hasLead),
    ladderNote:
      "BizBop stops at an approved proposal. A sale counts only when the buyer pays, and it is fulfilled only when the pickup happens.",
    goal,
    goalValue: String(w.minContributionCents / 100),
    money: money
      ? {
          item: money.label,
          price: formatCents(money.priceCents),
          cost: formatCents(money.variableCostCents),
          keep: formatCents(money.contributionCents),
          meets: money.contributionCents >= w.minContributionCents,
        }
      : null,
    moneyEmpty: "No bouquet is in play right now.",
    options,
    canProspect: decision.action === "prospect",
    capacity: `${free} bouquet${free === 1 ? "" : "s"} free${firstDate ? ` for ${formatDay(firstDate)}` : ""} and no open request`,
    unseen: log.filter((entry) => entry.fresh).length,
    log,
  };
}

type Lead = {
  name: string;
  url: string;
  host: string;
  excerpt: string;
  restriction: string | null;
  retrievedAt: string;
  priceCents: number;
  contributionCents: number;
  offerId: string;
  note: string;
  draft: string;
};

export function leadView(lead: Lead, w: Workspace): PartnerLeadView {
  const offer = w.offers.find((o) => o.id === lead.offerId);
  return {
    name: lead.name,
    url: lead.url,
    host: lead.host,
    excerpt: lead.excerpt,
    restriction: lead.restriction,
    retrieved: formatRetrieved(lead.retrievedAt),
    economics: `a ${offer?.name ?? "bouquet"} at ${formatCents(lead.priceCents)} keeps about ${formatCents(lead.contributionCents)} after your current costs.`,
    note: lead.note,
    draft: lead.draft,
  };
}

export const partnerMessages: Record<string, string> = {
  empty: "No public Austin pages matched. Try again to search a different kind of business.",
  unverified: "Your agent found pages but no sentence that proves the service. These are links only.",
  manual: "Claude could not read these pages just now. Open each source yourself before deciding.",
  no_match: "No good fit in this search. Try again to look at a different kind of business.",
  unavailable: "Partner research is unavailable right now. Nothing was searched or sent.",
  hold: "Your agent only looks for partners when you have free bouquets and no open request.",
};
