import { describe, expect, it } from "vitest";
import { businessView } from "@/components/business";
import { allowed } from "@/components/workspace";
import { transition } from "@/lib/bundle";
import { makeDemo, sampleBrief } from "@/lib/fixtures";

const today = "2026-12-12";

function pending() {
  let w = makeDemo(today);
  w = transition(w, { type: "confirm", brief: sampleBrief(today) }, today);
  return transition(w, { type: "request", revision: w.revision }, today);
}

describe("sample accounts", () => {
  it("A01 each account can only send its own events", () => {
    expect(allowed("buyer", { type: "approve", shopId: "bakery", revision: 1 })).toBe(false);
    expect(allowed("bakery", { type: "approve", shopId: "florist", revision: 1 })).toBe(false);
    expect(allowed("bakery", { type: "updateOffer", shopId: "florist", offerId: "garden", patch: { available: 0 }, revision: 1 })).toBe(false);
    expect(allowed("florist", { type: "request", revision: 1 })).toBe(false);
    expect(allowed("bakery", { type: "setGoal", minContributionCents: 1, revision: 1 })).toBe(false);
    expect(allowed("florist", { type: "setGoal", minContributionCents: 1100, revision: 1 })).toBe(true);
    expect(allowed("buyer", { type: "request", revision: 1 })).toBe(true);
    expect(allowed("bakery", { type: "approve", shopId: "bakery", revision: 1 })).toBe(true);
  });

  it("A02 a shop's home never carries the other shop's private terms", () => {
    const w = pending();
    const bakery = JSON.stringify(businessView(w, today, "bakery"));
    for (const secret of ["$28", "$22", "$19", "$14", "$13", "$10"]) expect(bakery).not.toContain(secret);
    const florist = JSON.stringify(businessView(w, today, "florist"));
    expect(florist).not.toContain("$60");
  });

  it("A03 the pending bundle needs each shop's decision with deterministic economics", () => {
    const w = pending();
    const florist = businessView(w, today, "florist");
    expect(florist.opportunity?.stage).toBe("needs_you");
    expect(florist.opportunity?.economics.map((r) => r.value)).toEqual(["$32", "− $19", "$13"]);
    const bakery = businessView(w, today, "bakery");
    expect(bakery.opportunity?.canDecide).toBe(true);
    expect(bakery.needed[0]).toContain("cost per cake");
    const approved = transition(w, { type: "approve", shopId: "bakery", revision: w.revision }, today);
    expect(businessView(approved, today, "bakery").opportunity?.stage).toBe("waiting");
  });
});
