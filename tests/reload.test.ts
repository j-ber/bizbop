import { afterEach, expect, test, vi } from "vitest";
import { plan, transition } from "@/lib/bundle";
import { makeDemo, sampleBrief } from "@/lib/fixtures";
import { applyReferral, loadReferral } from "@/lib/referrals";

const today = "2026-12-12";
const key = "bizbop.austin.v1";
function storage() {
  const values = new Map([["unrelated", "keep"]]);
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => values.get(k) ?? null,
    setItem: (k: string, value: string) => values.set(k, value),
    removeItem: (k: string) => values.delete(k),
  });
  return values;
}
afterEach(() => { vi.unstubAllGlobals(); });

function pending() {
  const w = transition(makeDemo(today), { type: "confirm", brief: sampleBrief(today) }, today);
  const requested = transition(w, { type: "request", revision: w.revision }, today);
  return applyReferral(requested, { type: "approve", shopId: "bakery", revision: w.revision }, today).workspace;
}

test("B11: reload retains one approval but notice expiry prevents completion", () => {
  const data = storage();
  const w = pending();
  expect(loadReferral("2026-12-17")).toMatchObject({ workspace: w, plan: { status: "pending" }, warning: null });
  const second = { type: "approve", revision: w.revision, shopId: "florist" } as const;
  expect(transition(w, second, "2026-12-18")).toBe(w);
  expect(applyReferral(w, second, "2026-12-17").plan.status).toBe("ready");
  const expired = loadReferral("2026-12-18");
  expect(expired.plan).toMatchObject({ status: "blocked", gap: "pickup" });
  applyReferral(expired.workspace, { type: "reset" }, today);
  expect(loadReferral(today).workspace.activity).toEqual([]);
  expect(data.get("unrelated")).toBe("keep");
});

test("B11/B15: corrupted stored terms cannot transfer Garden decisions to Petite", () => {
  const data = storage();
  const w = pending();
  const ready = transition(w, { type: "approve", shopId: "florist", revision: w.revision }, today);
  const changed = structuredClone(ready);
  changed.offers.find(o => o.id === "garden")!.available = 0;
  data.set(key, JSON.stringify(changed));
  const restored = loadReferral(today);
  expect(restored.plan).toMatchObject({ status: "proposed", subtotalCents: 8800 });
  const fresh = transition(restored.workspace, { type: "request", revision: w.revision }, today);
  expect(fresh.revision).toBeGreaterThan(w.revision);
  expect(fresh.approvals).toEqual({ bakery: null, florist: null });
  expect(transition(fresh, { type: "approve", shopId: "bakery", revision: w.revision }, today)).toBe(fresh);
  expect(plan(fresh, today).status).toBe("pending");
});

test("B11: corrupt or denied storage gives a warning and permits session-only edits", () => {
  const data = storage();
  for (const raw of ["{", '{"version":0}']) {
    data.set(key, raw);
    expect(loadReferral(today)).toMatchObject({ warning: expect.any(String), plan: { status: "edit" } });
  }
  const denied = () => { throw new Error("storage denied"); };
  vi.stubGlobal("localStorage", { getItem: denied, setItem: denied });
  const initial = loadReferral(today);
  expect(initial.warning).toBeTruthy();
  const changed = applyReferral(initial.workspace, { type: "confirm", brief: sampleBrief(today) }, today);
  expect(changed.warning).toBeTruthy();
  expect(changed.plan.status).toBe("proposed");
});
