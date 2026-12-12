import { describe, expect, it } from "vitest";
import { deskView } from "@/components/desk";
import { transition } from "@/lib/bundle";
import { makeDemo, sampleBrief } from "@/lib/fixtures";

const today = "2026-12-12";

function confirmed(budgetCents = 10000) {
  const w = makeDemo(today);
  return transition(w, { type: "confirm", brief: { ...sampleBrief(today), budgetCents } }, today);
}

describe("florist agent desk", () => {
  it("D01 shows the $13 Garden contribution for the $96 pair before any request", () => {
    const view = deskView(confirmed(), today, null, false);
    expect(view.money).toMatchObject({ item: "Garden bouquet", price: "$32", cost: "$19", keep: "$13", meets: true });
    expect(view.ladder.map((r) => r.state)).toEqual(["done", "now", "later", "later", "later"]);
    expect(view.options).toEqual([]);
  });

  it("D02 an $11 goal at a $90 budget offers two conditional options and applies neither", () => {
    let w = confirmed(9000);
    w = transition(w, { type: "setGoal", minContributionCents: 1100, revision: w.revision }, today);
    const view = deskView(w, today, null, false);
    expect(view.headline).toBe("This request falls short of your goal");
    expect(view.money).toMatchObject({ keep: "$10", meets: false });
    expect(view.options.map((o) => o.title)).toEqual([
      "Trim $1 from the Petite bouquet",
      "Ask the buyer about the Garden bouquet at $96",
    ]);
    expect(view.options[0]!.verifyLabel).toBe("I confirmed it · set cost to $13");
    expect(view.options[1]!.draft).toContain("$96, $6 over the buyer's $90");
    // Nothing changed in the workspace: still blocked at the same goal and cost.
    expect(w.offers.find((o) => o.id === "petite")!.variableCostCents).toBe(1400);
  });

  it("D03 a confirmed $1 saving clears the goal through a new revision without approvals", () => {
    let w = confirmed(9000);
    w = transition(w, { type: "setGoal", minContributionCents: 1100, revision: w.revision }, today);
    w = transition(w, { type: "updateOffer", shopId: "florist", offerId: "petite",
      patch: { variableCostCents: 1300 }, revision: w.revision }, today);
    const view = deskView(w, today, null, false);
    expect(view.money).toMatchObject({ item: "Petite bouquet", keep: "$11", meets: true });
    expect(view.options).toEqual([]);
    expect(w.approvals).toEqual({ bakery: null, florist: null });
  });

  it("D04 with no request the desk offers partner research and marks only others' events as new", () => {
    const w = makeDemo(today);
    const view = deskView(w, today, null, false);
    expect(view.canProspect).toBe(true);
    expect(view.capacity).toContain("2 bouquets free");
    const seen = "2000-01-01T00:00:00.000Z";
    let x = confirmed();
    x = transition(x, { type: "request", revision: x.revision }, today);
    x = transition(x, { type: "approve", shopId: "bakery", revision: x.revision }, today);
    const later = deskView(x, today, seen, false);
    expect(later.headline).toBe("New referral from Pecan Porch Bakes");
    expect(later.unseen).toBe(3);
    expect(later.log[0]!.text).toBe(`Pecan Porch Bakes approved version ${x.revision}`);
  });
});
