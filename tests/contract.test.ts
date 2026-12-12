import { expect, test } from "vitest";
import { briefSchema, workspaceSchema, type Brief, type Plan, type Workspace } from "@/lib/contracts";
import { makeDemo, sampleBrief } from "@/lib/fixtures";
import { offersFor, plan, transition } from "@/lib/bundle";

test("S1: the screen imports accept a fresh Austin demo and require buyer confirmation", () => {
  const today = "2026-12-12";
  const demo: Workspace = workspaceSchema.parse(makeDemo(today));
  const sample: Brief = briefSchema.parse(sampleBrief(today));
  expect(sample).toEqual({
    date: "2026-12-19", pickupTime: "11:00", area: "East Austin", fulfillment: "pickup",
    guests: 12, budgetCents: 10000, wantsCake: true, wantsFlowers: true,
  });
  expect(demo).toMatchObject({ revision: 0, brief: null, activity: [], requestedRevision: null,
    approvals: { bakery: null, florist: null } });
  const initial: Plan = plan(demo, today);
  expect(initial).toMatchObject({ status: "edit", previewOfferIds: [], allowanceCents: null });
  const confirmed = transition(demo, { type: "confirm", brief: sample }, today);
  expect(confirmed.brief).toEqual(sample);
  expect(demo.brief).toBeNull();
  expect(offersFor(confirmed, "buyer").map(o => o.id)).toEqual(["cake12", "garden", "petite"]);
});

test("S1: sample and offers follow the same pickup date across a year boundary", () => {
  const today = "2026-12-29";
  expect(sampleBrief(today).date).toBe("2027-01-05");
  for (const item of makeDemo(today).offers) expect(item.date).toBe("2027-01-05");
});
