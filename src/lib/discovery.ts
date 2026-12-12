import { z } from "zod";
import { discoveryFor } from "./bundle";
import { workspaceSchema, type Workspace } from "./contracts";
import { austinToday } from "./fixtures";

const result = z.object({
  state: z.enum(["review", "partial", "unverified", "manual", "empty"]),
  leads: z.array(z.object({
    name: z.string(), url: z.url({ protocol: /^https$/ }), retrievedAt: z.iso.datetime(),
    basis: z.enum(["search", "extract"]), excerpt: z.string().nullable(),
    observedPriceCents: z.int().positive().nullable(), fit: z.enum(["check", "conflict"]),
    reason: z.string(),
  })).max(2),
});

// One active inquiry per demo tab. Also cancel on form edits before confirmation.
let active: AbortController | undefined;
export function cancelDiscovery() {
  active?.abort();
  active = undefined;
}

export async function researchGap(workspace: Workspace, today = austinToday()) {
  cancelDiscovery();
  const input = discoveryFor(workspace, today);
  if (!input) return { state: "hold", leads: [] } as const;
  const revision = workspace.revision;
  const token = new AbortController();
  active = token;
  const stale = { state: "stale", leads: [] } as const;
  const isStale = () => {
    if (active !== token || revision !== workspace.revision) return true;
    let saved: string | null;
    try { saved = localStorage.getItem("bizbop.austin.v1"); }
    catch { return false; } // Session-only mode still has the token guard.
    if (!saved) return false;
    try { return workspaceSchema.parse(JSON.parse(saved)).revision !== revision; }
    catch { return true; }
  };
  try {
    const response = await fetch("/api/discover", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input), signal: token.signal,
    });
    const body: unknown = await response.json();
    if (isStale()) return stale;
    if (response.status === 504) return { state: "timeout", leads: [] } as const;
    if (!response.ok) return { state: "unavailable", leads: [] } as const;
    return result.parse(body);
  } catch {
    if (isStale()) return stale;
    return { state: "unavailable", leads: [] } as const;
  } finally {
    if (active === token) active = undefined;
  }
}
