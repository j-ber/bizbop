// Adapter from the engine to a business home screen. Amounts, eligibility and statuses come
// from src/lib (plan, offersFor, sellerDecision). This file only words them for one shop and
// only ever reads that shop's own private terms.

import { deskView } from "@/components/desk";
import { formatCents, formatDay, formatRetrieved, formatTime } from "@/components/format";
import type { ArtName } from "@/components/shared/illustrations";
import { sellerDecision } from "@/lib/agent";
import { offersFor, plan } from "@/lib/bundle";
import type { OfferId, ShopId, Workspace } from "@/lib/contracts";
import { shops } from "@/lib/fixtures";

const artFor: Record<OfferId, ArtName> = { cake12: "cake", garden: "garden", petite: "petite" };
const HANDOFF_BY = "10:30 am";

export type Tone = "good" | "warn" | "idle";

export type GoalView = { key: string; title: string; detail: string; tone: Tone; status: string; meter: number | null };

export type StockView = {
  id: OfferId; art: ArtName; name: string; price: string; minimum: string; cost: string; keep: string | null;
  units: string; inPlay: boolean; handoff: boolean;
  unitsValue: string; minimumValue: string; costValue: string;
};

export type OpportunityView = {
  stage: "needs_you" | "waiting" | "ready" | "declined" | "blocked";
  stageLabel: string;
  title: string;
  when: string;
  source: string;
  recommendation: string;
  explanation: string;
  bundle: { name: string; shop: string; price: string; yours: boolean }[];
  total: string | null;
  economics: { label: string; value: string; strong?: boolean }[];
  verdict: { tone: Tone; text: string } | null;
  checks: { label: string; value: string }[];
  partner: string;
  handoff: string;
  canDecide: boolean;
  offerId: OfferId | null;
  revision: number;
};

export type ActivityView = { key: string; time: string; kind: "decision" | "check" | "update" | "research"; text: string };

export type BusinessHomeView = {
  shop: string;
  status: string;
  attention: number;
  goals: GoalView[];
  stock: StockView[];
  opportunity: OpportunityView | null;
  empty: { title: string; text: string };
  needed: string[];
  activity: ActivityView[];
};

function dollars(cents: number | null) {
  return cents === null ? "" : (cents / 100).toFixed(cents % 100 ? 2 : 0);
}

function eventText(viewer: ShopId, event: string, shopId: string | null, revision: number) {
  const partner = viewer === "bakery" ? "florist" : "bakery";
  const who = shopId === viewer ? "You" : shopId === partner ? shops[partner as ShopId] : "The customer";
  switch (event) {
    case "confirm":
      return "The customer confirmed request details";
    case "request":
      return `The customer asked both shops to approve version ${revision}`;
    case "approve":
      return `${who} approved version ${revision}`;
    case "decline":
      return `${who} declined this request`;
    case "updateOffer":
      return shopId === viewer ? "You updated your terms. Earlier approvals were cleared" : `${who} updated its terms`;
    case "setGoal":
      return shopId === viewer ? "You changed your goal. Earlier approvals were cleared" : `${who} updated its terms`;
    case "reset":
      return "Sample data was reset";
    default:
      return event;
  }
}

function daysBetween(from: string, to: string) {
  return Math.round((Date.parse(to) - Date.parse(from)) / 86400000);
}

export function businessView(w: Workspace, today: string, shop: ShopId, hasLead = false): BusinessHomeView {
  const p = plan(w, today);
  const own = offersFor(w, shop).filter((o) => o.shopId === shop);
  const partnerId: ShopId = shop === "bakery" ? "florist" : "bakery";
  const requested = p.status === "pending" || p.status === "ready";
  const mine = own.find((o) => p.offerIds.includes(o.id));
  const declined = w.excludedShopIds.includes(shop);
  const decided = w.approvals[shop] === w.revision;
  const partnerDecided = w.approvals[partnerId] === w.revision;
  const desk = shop === "florist" ? deskView(w, today, null, hasLead) : null;
  const decision = shop === "florist" ? sellerDecision(w, today) : null;
  const brief = w.brief;
  const floor = (o: (typeof own)[number]) => ("floorCents" in o ? (o.floorCents as number) : null);
  const cost = (o: (typeof own)[number]) => ("variableCostCents" in o ? (o.variableCostCents as number | null) : null);

  const stock: StockView[] = own.map((o) => {
    const c = cost(o);
    return {
      id: o.id, art: artFor[o.id], name: o.name, price: formatCents(o.priceCents),
      minimum: floor(o) === null ? "Not set" : formatCents(floor(o)!),
      cost: c === null ? "Not set" : formatCents(c),
      keep: c === null ? null : formatCents(o.priceCents - c),
      units: `${o.available} available`, inPlay: p.offerIds.includes(o.id), handoff: o.handoffConfirmed,
      unitsValue: String(o.available), minimumValue: dollars(floor(o)), costValue: dollars(c),
    };
  });

  // One live opportunity: the customer's bundle, when it involves this shop.
  let opportunity: OpportunityView | null = null;
  if (brief) {
    const visible = offersFor(w, shop);
    const bundle = p.offerIds.map((id) => {
      const o = visible.find((x) => x.id === id)!;
      return { name: o.name, shop: shops[o.shopId], price: formatCents(o.priceCents), yours: o.shopId === shop };
    });
    const when = `${formatDay(brief.date)} · ${formatTime(brief.pickupTime)} at ${shops.bakery}`;
    const source = shop === "bakery" ? "Your customer added flowers from a neighbor" : `Referral from ${shops.bakery}`;
    const handoff = shop === "bakery"
      ? `Hold the cake and ${shops.florist}'s wrapped flowers for one pickup.`
      : `Bring the wrapped flowers to ${shops.bakery} by ${HANDOFF_BY}.`;
    const checks: OpportunityView["checks"] = [];
    const economics: OpportunityView["economics"] = [];
    let verdict: OpportunityView["verdict"] = null;
    if (mine) {
      const f = floor(mine);
      const c = cost(mine);
      economics.push({ label: "Payout from this bundle", value: formatCents(mine.priceCents) });
      if (c !== null) economics.push({ label: "Estimated cost", value: `− ${formatCents(c)}` });
      if (c !== null) economics.push({ label: "You keep", value: formatCents(mine.priceCents - c), strong: true });
      if (f !== null) checks.push({ label: "Minimum payout", value: `${formatCents(f)} · this pays ${formatCents(mine.priceCents)}` });
      if (shop === "florist") checks.push({ label: "Your goal", value: `Keep ${formatCents(w.minContributionCents)} per bouquet` });
      checks.push({ label: "Stock", value: `${mine.available} available · nothing reserved` });
      checks.push({ label: "Notice", value: `${daysBetween(today, brief.date)} days · you need ${mine.leadDays}` });
      checks.push({ label: "Pickup", value: `${formatTime(brief.pickupTime)} at ${shops.bakery} · handoff confirmed` });
      verdict = c === null && shop === "bakery"
        ? { tone: "idle", text: "Meets your minimum. Add a cake cost to see what you keep." }
        : { tone: "good", text: shop === "florist" ? `Meets your ${formatCents(w.minContributionCents)} goal` : "Meets your terms" };
    }
    const base = { title: `Birthday pickup for ${brief.guests}`, when, source, bundle,
      total: p.subtotalCents === null ? null : `${formatCents(p.subtotalCents)} bundle before tax`,
      economics, verdict, checks, handoff, offerId: mine?.id ?? null, revision: w.revision };
    const partnerLine = `${shops[partnerId]} ${partnerDecided ? "has approved this version." : "has not decided yet."}`;

    if (declined) {
      opportunity = { ...base, stage: "declined", stageLabel: "Declined", canDecide: false,
        recommendation: "You declined this request",
        explanation: "Your items stay out of this customer's proposals. Nothing else changes.", partner: "" };
    } else if (mine && p.status === "ready") {
      opportunity = { ...base, stage: "ready", stageLabel: "Approved by both", canDecide: false,
        recommendation: "Both shops approved this proposal",
        explanation: "This is an approved proposal, not a sale. No payment was taken and nothing was reserved.",
        partner: partnerLine };
    } else if (mine && p.status === "pending" && decided) {
      opportunity = { ...base, stage: "waiting", stageLabel: `Waiting on ${shops[partnerId]}`, canDecide: false,
        recommendation: "You approved this version",
        explanation: `Your agent will show the outcome here once ${shops[partnerId]} decides.`, partner: partnerLine };
    } else if (mine && p.status === "pending") {
      const explain = shop === "florist" && desk?.money
        ? `${shops.bakery} referred a customer who wants a ${mine.name}. It pays ${desk.money.price}; after your estimated ${desk.money.cost} in costs you keep ${desk.money.keep}, which meets your goal. Stock, notice and the ${HANDOFF_BY} handoff all fit.`
        : `Your customer wants the ${mine.name} with flowers from ${shops.florist}. It pays your full ${formatCents(mine.priceCents)} price, above your minimum, and fits your stock, notice and pickup window.`;
      opportunity = { ...base, stage: "needs_you", stageLabel: "Needs your decision", canDecide: true,
        recommendation: "Recommended: approve", explanation: explain, partner: partnerLine };
    } else if (mine && p.status === "proposed") {
      opportunity = { ...base, stage: "waiting", stageLabel: "Customer reviewing", canDecide: false,
        recommendation: "The customer is reviewing a bundle with your item",
        explanation: "Nothing to decide yet. You will be asked once the customer requests this version.",
        partner: "" };
    } else if (shop === "florist" && decision?.action === "recover") {
      opportunity = { ...base, stage: "needs_you", stageLabel: "Below your goal", canDecide: false,
        recommendation: desk!.headline, explanation: desk!.summary, partner: "", offerId: null };
    } else if (p.status === "blocked") {
      opportunity = { ...base, stage: "blocked", stageLabel: "Not possible yet", canDecide: false,
        recommendation: "This request cannot be met as asked", explanation: p.reasons.join(" "), partner: "" };
    }
  }

  // Goals: the owner's own terms, checked against the live opportunity.
  const goals: GoalView[] = [];
  if (shop === "florist") {
    const money = desk?.money;
    goals.push({
      key: "keep", title: `Keep ${formatCents(w.minContributionCents)} per bouquet`,
      detail: "after flowers, wrap and the handoff trip",
      tone: money ? (money.meets ? "good" : "warn") : "idle",
      status: money ? `${money.item}: ${money.keep} kept` : "No bouquet in play",
      meter: money ? Math.min(1, Number(money.keep.replace(/[$,]/g, "")) / Math.max(0.01, w.minContributionCents / 100)) : null,
    });
  } else {
    const cake = own[0];
    const f = cake ? floor(cake) : null;
    goals.push({
      key: "floor", title: `Never below ${f === null ? "your minimum" : formatCents(f)} per cake`,
      detail: "minimum payout for any shared order",
      tone: mine ? "good" : "idle",
      status: mine ? `This bundle pays ${formatCents(mine.priceCents)}` : "No bundle in play", meter: mine ? 1 : null,
    });
  }
  const steps = [brief !== null, requested, p.status === "ready"];
  const reached = steps.filter(Boolean).length;
  goals.push({
    key: "bundle", title: shop === "bakery" ? "Offer flowers with every celebration cake" : "Reach customers through partner shops",
    detail: "progress on the current shared order",
    tone: reached === 3 ? "good" : "idle",
    status: ["No shared order yet", "Customer is choosing", "Waiting on approvals", "Approved proposal"][reached]!,
    meter: reached / 3,
  });

  const needed: string[] = [];
  if (shop === "bakery" && own.some((o) => cost(o) === null)) needed.push("Your cost per cake, so your agent can show what you keep.");
  if (shop === "florist" && own.some((o) => cost(o) === null)) needed.push("Bouquet costs. Your agent will not quote without them.");
  if (opportunity?.stage === "needs_you" && opportunity.canDecide) needed.push("Your decision on this version.");
  if (requested && mine && !partnerDecided && !declined) needed.push(`${shops[partnerId]}'s decision.`);
  if (p.status === "proposed" && mine) needed.push("The customer's go-ahead.");

  const activity: ActivityView[] = [...w.activity].reverse().slice(0, 8).map((e, i) => ({
    key: `${e.at}-${i}`, time: formatRetrieved(e.at),
    kind: e.event === "approve" || e.event === "decline" ? "decision" : e.event === "request" || e.event === "confirm" ? "check" : "update",
    text: eventText(shop, e.event, e.shopId, e.revision),
  }));
  if (opportunity && mine) {
    activity.unshift({ key: "check-now", time: "Now", kind: "check",
      text: `Checked version ${w.revision} against your price, minimum, stock, notice and pickup window` });
  }

  const attention = opportunity?.stage === "needs_you" ? 1 : 0;
  const empty = shop === "florist" && desk?.canProspect
    ? { title: "No open requests", text: `You have ${desk.capacity}. Your agent can research Austin businesses whose customers also need flowers.` }
    : { title: "Nothing needs you right now", text: shop === "bakery"
        ? "Your cake page offers “Add flowers from a neighbor”. When a customer asks for a bundle, it appears here with your agent’s check."
        : "When a partner refers a customer, the request appears here with your agent’s check against your goal." };

  return {
    shop: shops[shop],
    status: attention ? "1 opportunity needs your decision" : opportunity ? opportunity.stageLabel : "All caught up",
    attention, goals, stock, opportunity, empty, needed, activity,
  };
}
