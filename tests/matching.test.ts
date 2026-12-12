import { expect, test } from "vitest";
import { plan, transition, discoveryFor, offersFor } from "@/lib/bundle";
import { parseBriefFields, parseMoney, type Workspace, type ShopId, type OfferId, type Offer } from "@/lib/contracts";
import { makeDemo, sampleBrief } from "@/lib/fixtures";

const today = "2026-12-12";
const sample = sampleBrief(today);
const confirm = (w = makeDemo(today), budgetCents = sample.budgetCents) =>
  transition(w, { type: "confirm", brief: { ...sample, budgetCents } }, today);
const request = (w: Workspace) => transition(w, { type: "request", revision: w.revision }, today);
const approve = (w: Workspace, shopId: ShopId, revision = w.revision) =>
  transition(w, { type: "approve", revision, shopId }, today);
const ready = () => approve(approve(request(confirm()), "bakery"), "florist");
const change = (w: Workspace, offerId: OfferId,
  patch: Partial<Pick<Offer, "available" | "floorCents" | "handoffConfirmed">>) =>
  transition(w, { type: "updateOffer", shopId: offerId === "cake12" ? "bakery" : "florist",
    offerId, patch, revision: w.revision }, today);

test("B01: $96 for 12 with one bakery pickup, before request", () => {
  const w = confirm();
  expect(plan(w, today)).toMatchObject({ status: "proposed", offerIds: ["cake12", "garden"],
    subtotalCents: 9600, remainingCents: 400, gap: null, allowanceCents: null });
  expect(w.approvals).toEqual({ bakery: null, florist: null });
  for (const item of w.offers) expect(item).toMatchObject({
    pickupShopId: "bakery", pickupTime: "11:00", handoffConfirmed: true,
  });
  expect(approve(w, "bakery")).toBe(w);
  expect(discoveryFor(w, today)).toBeNull();
});

test("B02: only distinct approvals count and neither reserves inventory", () => {
  const w = request(confirm());
  const first = approve(w, "bakery");
  expect(approve(first, "bakery")).toBe(first);
  expect(plan(first, today).status).toBe("pending");
  const both = approve(first, "florist");
  expect(plan(both, today).status).toBe("ready");
  expect(both.offers).toEqual(makeDemo(today).offers);
  expect(both.activity.map(a => a.event)).toEqual(["confirm", "request", "approve", "approve"]);
});

test("B03: lowering the cap to $90 requires a new request and two fresh approvals for $88", () => {
  const prior = ready();
  const next = confirm(prior, 9000);
  expect(next).toMatchObject({ revision: prior.revision + 1, requestedRevision: null,
    approvals: { bakery: null, florist: null } });
  expect(plan(next, today)).toMatchObject({ status: "proposed", offerIds: ["cake12", "petite"],
    subtotalCents: 8800, remainingCents: 200 });
  const pending = request(next);
  expect(approve(pending, "florist", prior.revision)).toBe(pending);
  expect(plan(approve(approve(pending, "florist"), "bakery"), today).status).toBe("ready");
});

test("B04: exact cap works, one cent under blocks with no partial quote", () => {
  const exact = confirm(makeDemo(today), 8800);
  expect(plan(exact, today)).toMatchObject({ subtotalCents: 8800, remainingCents: 0 });
  const short = confirm(exact, 8799);
  expect(plan(short, today)).toMatchObject({ status: "blocked", gap: "budget",
    offerIds: [], subtotalCents: null, remainingCents: null, allowanceCents: 2399 });
  expect(request(short)).toBe(short);
  expect(short.offers).toEqual(makeDemo(today).offers);
});

test("B06: no bouquets leaves a cake preview and $36 for research only", () => {
  const small = change(confirm(), "garden", { available: 0 });
  expect(plan(small, today)).toMatchObject({ subtotalCents: 8800, offerIds: ["cake12", "petite"] });
  const gap = change(small, "petite", { available: 0 });
  expect(plan(gap, today)).toMatchObject({ status: "blocked", gap: "flowers",
    previewOfferIds: ["cake12"], offerIds: [], subtotalCents: null, remainingCents: null,
    allowanceCents: 3600 });
  expect(discoveryFor(gap, today)).toEqual({ category: "flowers", area: "East Austin",
    date: "2026-12-19", pickupTime: "11:00", maxItemCents: 3600 });
  expect(request(gap)).toBe(gap);
  expect(approve(gap, "florist")).toBe(gap);
  expect(discoveryFor(confirm(gap, 6400), today)).toBeNull();
  expect(discoveryFor(change(gap, "cake12", { available: 0 }), today)).toBeNull();
});

test("B05: payout floors protect each shop and are never projected to others", () => {
  const small = change(confirm(), "garden", { floorCents: 3300 });
  expect(plan(small, today).offerIds).toEqual(["cake12", "petite"]);
  const gap = change(small, "petite", { floorCents: 2500 });
  expect(plan(gap, today)).toMatchObject({ gap: "flowers", status: "blocked" });
  for (const viewer of ["buyer", "bakery", "florist"] as const) {
    for (const item of offersFor(gap, viewer)) {
      expect("floorCents" in item).toBe(item.shopId === viewer);
      expect("variableCostCents" in item).toBe(item.shopId === viewer);
    }
  }
  expect(discoveryFor(gap, today)).toEqual({ category: "flowers", area: sample.area,
    maxItemCents: 3600, date: sample.date, pickupTime: sample.pickupTime });
});

test("B07: declining excludes the whole shop through all edits until reset", () => {
  const pending = approve(request(confirm()), "bakery");
  const declined = transition(pending, { type: "decline", shopId: "florist",
    revision: pending.revision }, today);
  expect(declined).toMatchObject({ requestedRevision: null, approvals: { bakery: null, florist: null },
    excludedShopIds: ["florist"] });
  expect(plan(declined, today).gap).toBe("flowers");
  const edited = confirm(declined, 9000);
  expect(plan(edited, today).gap).toBe("flowers");
  const reset = transition(edited, { type: "reset" }, today);
  expect(reset).toEqual({ ...makeDemo(today), revision: edited.revision + 1 });
  expect(plan(confirm(reset), today).subtotalCents).toBe(9600);
});

test("B08: incompatible handoff or time blocks pickup and research", () => {
  const one = change(confirm(), "garden", { handoffConfirmed: false });
  expect(plan(one, today).reasons.join(" ")).toMatch(/handoff|pickup/i);
  const both = change(one, "petite", { handoffConfirmed: false });
  const late = transition(makeDemo(today), { type: "confirm", brief: { ...sample, pickupTime: "11:01" } }, today);
  for (const w of [both, late]) {
    expect(plan(w, today)).toMatchObject({ gap: "pickup", status: "blocked", subtotalCents: null });
    expect(discoveryFor(w, today)).toBeNull();
  }
});

test("B09: serving size, cheapest eligible complement and exact notice boundary", () => {
  const group = transition(confirm(), { type: "confirm", brief: { ...sample, guests: 13 } }, today);
  expect(plan(group, today)).toMatchObject({ gap: "cake", previewOfferIds: ["petite"] });
  expect(discoveryFor(group, today)).toMatchObject({ category: "cake", guests: 13, maxItemCents: 7600 });
  const w = confirm(group);
  expect(plan(w, "2026-12-17").status).toBe("proposed");
  expect(plan(w, "2026-12-18")).toMatchObject({ status: "blocked", gap: "pickup",
    reasons: [expect.stringMatching(/notice/i)] });
});

test("B10: manual form rejects invalid budgets, guests and unknown fulfillment", () => {
  expect(parseMoney(" 87.9 ")).toBe(8790);
  const form = { ...sample, guests: "12", budget: "100" };
  for (const budget of ["", "-1", "1.234", "1e2", "0", "90071992547409.92"]) {
    expect(parseBriefFields({ ...form, budget }).success).toBe(false);
  }
  for (const edit of [{ guests: "1.5" }, { date: "2026-02-30" }, { fulfillment: null }]) {
    expect(parseBriefFields({ ...form, ...edit }).success).toBe(false);
  }
  for (const edit of [{ fulfillment: "delivery" as const }, { wantsFlowers: false }, { area: "West Austin" }]) {
    const w = transition(confirm(), { type: "confirm", brief: { ...sample, ...edit } }, today);
    expect(plan(w, today).status).toBe("edit");
    expect(request(w)).toBe(w);
  }
});

test("B10: unauthorized or invalid stock and unsafe totals cannot produce a request", () => {
  const w = confirm();
  expect(change(w, "cake12", { available: -1 })).toBe(w);
  expect(transition(w, { type: "updateOffer", shopId: "florist", offerId: "cake12",
    patch: { available: 0 }, revision: w.revision }, today)).toBe(w);
  const unsafe = { ...w, offers: w.offers.map(o => o.id === "cake12"
    ? { ...o, priceCents: Number.MAX_SAFE_INTEGER } : o) };
  expect(plan(unsafe, today)).toMatchObject({ status: "edit", subtotalCents: null });
  expect(request(unsafe)).toBe(unsafe);
});

test("B15: identical edits do nothing, changed stock clears the ready summary", () => {
  const w = ready();
  expect(confirm(w)).toBe(w);
  expect(change(w, "garden", { available: 1 })).toBe(w);
  const next = change(w, "garden", { available: 0 });
  expect(plan(next, today)).toMatchObject({ status: "proposed", subtotalCents: 8800,
    reasons: [expect.stringMatching(/stock|sold out/i)] });
  expect(next).toMatchObject({ revision: w.revision + 1, requestedRevision: null,
    approvals: { bakery: null, florist: null } });
  expect(approve(request(next), "bakery", w.revision).approvals.bakery).toBeNull();
  expect(transition(next, { type: "updateOffer", shopId: "florist", offerId: "garden",
    patch: { available: 1 }, revision: w.revision }, today)).toBe(next);
});
