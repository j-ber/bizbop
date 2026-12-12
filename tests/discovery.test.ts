import { expect, test, vi } from "vitest";
import { researchGap, cancelDiscovery } from "@/lib/discovery";
import { applyReferral } from "@/lib/referrals";
import { transition, plan } from "@/lib/bundle";
import { sampleBrief, makeDemo } from "@/lib/fixtures";
import { network } from "./offline";

const today = "2026-12-12";
const brief = { ...sampleBrief(today), budgetCents: 8700 };
const gap = transition(makeDemo(today), { type: "confirm", brief }, today);
const empty = () => Response.json({ state: "empty", leads: [] });

// Deliberately ignore AbortSignal to reproduce an already-buffered late response.
function startSlow() {
  let finish!: (response: Response) => void;
  network.mockImplementationOnce(() => new Promise<Response>(resolve => { finish = resolve; }));
  const pending = researchGap(gap, today);
  return { pending, finish };
}

test.each(["edit", "reset"] as const)("B12: late results are discarded after %s", async action => {
  vi.stubGlobal("localStorage", { getItem: () => null, setItem: vi.fn(), removeItem: vi.fn() });
  const { pending, finish } = startSlow();
  const next = applyReferral(gap, action === "edit"
    ? { type: "confirm", brief: sampleBrief(today) } : { type: "reset" }, today);
  const snapshot = structuredClone(next.workspace);
  finish(empty());
  expect(await pending).toEqual({ state: "stale", leads: [] });
  expect(next.workspace).toEqual(snapshot);
  expect(plan(next.workspace, today).status).toBe(action === "edit" ? "proposed" : "edit");
  expect((await researchGap(next.workspace, today)).state).toBe("hold");
  expect(network).toHaveBeenCalledOnce();
});

test("B12: same-revision retries, unsaved edits and cross-tab edits retire old responses", async () => {
  vi.stubGlobal("localStorage", { getItem: () => null });
  const first = startSlow();
  network.mockResolvedValueOnce(empty());
  expect((await researchGap(gap, today)).state).toBe("empty");
  first.finish(empty());
  expect((await first.pending).state).toBe("stale");
  const second = startSlow();
  cancelDiscovery();
  second.finish(empty());
  expect((await second.pending).state).toBe("stale");
  const third = startSlow();
  vi.stubGlobal("localStorage", { getItem: () => JSON.stringify(transition(gap, { type: "reset" }, today)) });
  third.finish(empty());
  expect((await third.pending).state).toBe("stale");
});
