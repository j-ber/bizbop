import { sellerDecision } from "./agent";
import { plan, transition } from "./bundle";
import { workspaceSchema, type Workspace, type BundleEvent } from "./contracts";
import { austinToday, makeDemo } from "./fixtures";
import { cancelDiscovery } from "./discovery";
import { cancelScout, resetScout } from "./scout";

const key = "bizbop.austin.v1";

// One demo browser, one active writer. Derive the recommendation again on every read
// so a proposal cannot stay actionable past its notice window.
export function snapshot(workspace: Workspace, today = austinToday()) {
  return { workspace, plan: plan(workspace, today), seller: sellerDecision(workspace, today) };
}

export function loadReferral(today = austinToday()) {
  try {
    const saved = localStorage.getItem(key);
    const workspace = saved === null ? makeDemo(today) : workspaceSchema.parse(JSON.parse(saved));
    return { ...snapshot(workspace, today), warning: null };
  } catch {
    return { ...snapshot(makeDemo(today), today),
      warning: "Could not restore this demo. Reset it or continue in this tab." };
  }
}

export function applyReferral(workspace: Workspace, event: BundleEvent, today = austinToday()) {
  const next = transition(workspace, event, today);
  if (next !== workspace) {
    cancelDiscovery();
    if (event.type === "reset") resetScout();
    else cancelScout();
  }
  const result = snapshot(next, today);
  try {
    if (next !== workspace) localStorage.setItem(key, JSON.stringify(next));
    return { ...result, warning: null };
  } catch {
    return { ...result, warning: "Storage unavailable. Changes only last in this tab." };
  }
}
