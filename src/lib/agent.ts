import { plan, transition } from "./bundle";
import type { Offer, Workspace } from "./contracts";

export function usd(cents: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD",
    minimumFractionDigits: cents % 100 ? 2 : 0 }).format(cents / 100);
}

function economics(o: Offer) {
  return {
    offerId: o.id, name: o.name, priceCents: o.priceCents, variableCostCents: o.variableCostCents,
    contributionCents: o.variableCostCents === null ? null : o.priceCents - o.variableCostCents,
  };
}

// Re-run each hypothetical through the same constraints. Never apply a hypothetical.
function recovery(w: Workspace, today: string) {
  if (!w.brief || w.excludedShopIds.length) return [];
  const cake = w.offers.find(o => o.id === "cake12")!;
  const options = [];
  for (const o of w.offers.filter(o => o.shopId === "florist" && o.available > 0)) {
    if (o.variableCostCents === null) continue;
    const total = o.priceCents + cake.priceCents;
    const savings = o.variableCostCents - (o.priceCents - w.minContributionCents);
    if (total > w.brief.budgetCents && Number.isSafeInteger(total)) {
      const alternative = plan({ ...w, brief: { ...w.brief, budgetCents: total } }, today);
      if (alternative.offerIds.includes(o.id)) {
        options.push({ kind: "buyer_budget", offerId: o.id, differenceCents: total - w.brief.budgetCents,
          text: o.name + " would fit if the buyer chooses a " + usd(total) + " budget." });
      }
    } else if (savings > 0 && savings <= o.variableCostCents) {
      const cost = o.variableCostCents - savings;
      const offers = w.offers.map(item => item.id === o.id ? { ...o, variableCostCents: cost } : item);
      if (plan({ ...w, offers }, today).offerIds.includes(o.id)) {
        options.push({ kind: "verify_cost", offerId: o.id, differenceCents: savings,
          text: "Can a shared handoff save " + usd(savings) + " on " + o.name +
            "? Only revise costs if you can confirm " + usd(cost) + " or less." });
      }
    }
  }
  return options.sort((a, b) => a.differenceCents - b.differenceCents);
}

export function sellerDecision(w: Workspace, today: string) {
  const p = plan(w, today);
  const selected = w.offers.find(o => o.shopId === "florist" && p.offerIds.includes(o.id));
  const request = p.status === "pending" || p.status === "ready";
  const common = { revision: w.revision, minContributionCents: w.minContributionCents,
    requested: request, item: selected ? economics(selected) : null, status: p.status,
    canReview: p.status === "pending" && w.approvals.florist !== w.revision };
  const result = (action: "review" | "wait" | "ready" | "recover" | "prospect" | "hold",
    summary: string, alternatives: ReturnType<typeof recovery> = []) =>
    ({ ...common, action, summary, alternatives });
  if (selected && request) {
    if (p.status === "ready") return result("ready", "Both shops approved. This is a proposal only.");
    if (!common.canReview) return result("wait", "Waiting for the bakery to review this version.");
    return result("review", "Bakery referral for " + selected.name + ". " +
      usd(common.item!.contributionCents!) + " after estimated costs. Bring it to the bakery by 10:30 am.");
  }
  if (p.status === "proposed") return result("wait", "Waiting for the buyer to request this version.");
  if (w.excludedShopIds.length) return result("hold", "A shop declined. Do not pursue this referral.");
  if (p.status === "blocked") {
    const alternatives = recovery(w, today);
    if (alternatives.length) return result("recover", "No deal meets both sides' terms.", alternatives);
    if (w.offers.some(o => o.shopId === "florist" && o.available && o.variableCostCents === null)) {
      return result("hold", "Confirm costs before quoting.");
    }
    return result("hold", p.reasons[0]);
  }
  if (w.brief) return result("hold", "Review the customer's request before taking action.");
  return prospectOffer(w, today)
    ? result("prospect", "Capacity available. Look for an Austin bakery that takes celebration orders.")
    : result("hold", "Check your stock, notice and contribution before looking for partners.");
}

// A public business is a potential partner. Check the seller's own capacity before searching.
export function prospectOffer(w: Workspace, today: string) {
  return w.offers.filter(o => o.shopId === "florist" && o.available > 0 && o.handoffConfirmed &&
    o.priceCents >= o.floorCents && o.variableCostCents !== null &&
    o.priceCents - o.variableCostCents >= w.minContributionCents &&
    Date.parse(o.date) - Date.parse(today) >= o.leadDays * 86400000)
    .sort((a, b) => (b.priceCents - b.variableCostCents!) - (a.priceCents - a.variableCostCents!))[0];
}

// A separate confirmation step applies only an actual shop edit, never a suggested saving.
export function previewGoal(w: Workspace, minContributionCents: number, today: string) {
  const after = transition(w, { type: "setGoal", minContributionCents, revision: w.revision }, today);
  return { before: sellerDecision(w, today), after: sellerDecision(after, today) };
}
