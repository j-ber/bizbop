import { z } from "zod";
import { sellerDecision } from "./agent";
import { workspaceSchema, type Workspace } from "./contracts";
import { austinToday } from "./fixtures";

// Browser adapter for the fictional florist. Run on an explicit owner action.
// Reopening the shop reads the last result. It never spends a search on page load.
const key = "bizbop.austin.scout.v1";
const channel = z.enum(["bakery", "photography"]);
const lead = z.object({
  url: z.url({ protocol: /^https$/ }), host: z.string().max(253),
  name: z.string(), excerpt: z.string(), restriction: z.string().nullable(),
  retrievedAt: z.iso.datetime(), offerId: z.enum(["garden", "petite"]),
  priceCents: z.int().positive(), contributionCents: z.int().nonnegative(),
  draft: z.string(), note: z.string(),
});
const response = z.object({
  decision: z.object({ revision: z.int() }),
  state: z.enum(["hold", "empty", "unverified", "manual", "no_match", "review"]),
  lead: lead.nullable(), nextChannel: channel.optional(),
  links: z.array(z.object({ name: z.string(), url: z.url({ protocol: /^https$/ }) })).optional(),
});
const memory = z.object({
  dismissedHosts: z.array(z.string().max(253)).max(20),
  channel, day: z.string(), revision: z.int(), lead: lead.nullable(),
});
type Memory = z.infer<typeof memory>;

function remember(value: Memory) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function read(w: Workspace): Memory {
  const today = austinToday();
  const empty: Memory = { dismissedHosts: [], day: today, revision: w.revision, channel: "bakery", lead: null };
  try {
    const saved = localStorage.getItem(key);
    if (!saved) return empty;
    const state = memory.parse(JSON.parse(saved));
    if (state.day !== today || state.revision !== w.revision ||
        sellerDecision(w, today).action !== "prospect") {
      return { ...empty, dismissedHosts: state.dismissedHosts, channel: state.channel };
    }
    return state;
  } catch {
    return empty;
  }
}

let active: AbortController | undefined;
export function cancelScout() {
  active?.abort();
  active = undefined;
}

export function resetScout() {
  cancelScout();
  try { localStorage.removeItem(key); } catch { /* session-only storage */ }
}

export function savedLead(w: Workspace) {
  return read(w).lead;
}

export function dismissLead(w: Workspace, host: string) {
  cancelScout();
  const state = read(w);
  if (state.lead?.host !== host) return false;
  const dismissedHosts = [...new Set([...state.dismissedHosts, host])].slice(-20);
  return remember({ ...state, dismissedHosts, lead: null });
}

export async function scoutPartners(w: Workspace) {
  cancelScout();
  const state = read(w);
  const decision = sellerDecision(w, state.day);
  if (decision.action !== "prospect") return { state: "hold", lead: null } as const;
  if (state.lead) return { state: "review", lead: state.lead, saved: true } as const;
  const controller = new AbortController();
  active = controller;
  const stale = { state: "stale", lead: null } as const;
  try {
    const res = await fetch("/api/agent", {
      method: "POST", headers: { "Content-Type": "application/json" }, signal: controller.signal,
      body: JSON.stringify({ action: "prospect", workspace: w, channel: state.channel,
        dismissedHosts: state.dismissedHosts }),
    });
    if (!res.ok) throw new Error("Partner lookup unavailable.");
    const data = response.parse(await res.json());
    if (active !== controller || data.decision.revision !== w.revision || austinToday() !== state.day) return stale;
    // Another tab may have advanced the inquiry while Tavily was reading.
    let current: string | null;
    try { current = localStorage.getItem("bizbop.austin.v1"); } catch { current = null; }
    if (current && workspaceSchema.parse(JSON.parse(current)).revision !== w.revision) return stale;
    const saved = remember({ ...state, channel: data.nextChannel ?? state.channel, lead: data.lead });
    return { ...data, saved };
  } catch {
    if (controller.signal.aborted) return stale;
    return { state: "unavailable", lead: null } as const;
  } finally {
    if (active === controller) active = undefined;
  }
}
