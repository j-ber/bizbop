"use client";

// The one shared workspace behind every account tab in this browser.
// Each tab keeps a copy in React state, follows other tabs through the `storage` event and,
// before every write, re-reads the saved copy and applies the event to that. A tab that is
// behind therefore cannot overwrite newer approvals, terms or a reset made in another tab:
// the engine rejects its event because the revision it saw is no longer current.
//
// This is UI-level separation, not access control. Every tab can read the whole workspace,
// including each shop's private terms, through the browser's own storage tools.

import { useCallback, useEffect, useRef, useState } from "react";
import type { AccountId } from "@/components/accounts";
import { clearSaved, loadSaved, save, STORAGE_KEY } from "@/components/storage";
import { transition } from "@/lib/bundle";
import { type BundleEvent, type Workspace, workspaceSchema } from "@/lib/contracts";
import { makeDemo } from "@/lib/fixtures";

// Which account may send which event. The engine checks item ownership, not who is acting,
// so the screen enforces it here before anything reaches transition().
export function allowed(account: AccountId, event: BundleEvent): boolean {
  switch (event.type) {
    case "confirm":
    case "request":
      return account === "buyer";
    case "approve":
    case "decline":
    case "updateOffer":
      return event.shopId === account;
    case "setGoal":
      return account === "florist";
    case "reset":
      return true;
  }
}

export type DispatchResult = "applied" | "unchanged" | "stale" | "refused" | "unsaved";

function validate(raw: unknown): Workspace | null {
  const result = workspaceSchema.safeParse(raw);
  return result.success ? result.data : null;
}

export function useWorkspace(account: AccountId, today: string) {
  const [workspace, setWorkspace] = useState<Workspace>(() => makeDemo(today));
  const [loaded, setLoaded] = useState(false);
  const [persistent, setPersistent] = useState(true);
  const [recovered, setRecovered] = useState(false);
  // Set when another tab changed the workspace under this one, or a write lost a race.
  const [synced, setSynced] = useState<string | null>(null);
  const latest = useRef(workspace);
  latest.current = workspace;

  useEffect(() => {
    const first = loadSaved(validate);
    setPersistent(first.persistent);
    setRecovered(first.corrupted);
    if (first.value) setWorkspace(first.value);
    setLoaded(true);

    const onStorage = (event: StorageEvent) => {
      if (event.key !== null && event.key !== STORAGE_KEY) return;
      if (event.newValue === null) {
        // Cleared elsewhere. Keep showing this tab's copy rather than inventing a fresh start.
        return;
      }
      let next: Workspace | null = null;
      try {
        next = validate(JSON.parse(event.newValue));
      } catch {
        next = null;
      }
      if (!next) {
        setRecovered(true);
        return;
      }
      // Approvals do not change the revision, so compare the whole value.
      if (JSON.stringify(next) !== JSON.stringify(latest.current)) {
        setWorkspace(next);
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const dispatch = useCallback(
    (event: BundleEvent): DispatchResult => {
      if (!allowed(account, event)) return "refused";
      // Fresh read. A corrupt saved copy stops the write instead of being replaced silently.
      const saved = loadSaved(validate);
      if (saved.corrupted) {
        setRecovered(true);
        return "refused";
      }
      const base = saved.value ?? (saved.persistent ? makeDemo(today) : latest.current);
      if (saved.value && JSON.stringify(saved.value) !== JSON.stringify(latest.current)) {
        setWorkspace(saved.value);
      }
      const next = transition(base, event, today);
      if (next === base) {
        const stale = "revision" in event && event.revision !== undefined && event.revision !== base.revision;
        if (stale) setSynced("This changed in another window. You are now looking at the latest version.");
        return stale ? "stale" : "unchanged";
      }
      const ok = save(next);
      setPersistent(ok);
      setSynced(null);
      setWorkspace(next);
      return ok ? "applied" : "unsaved";
    },
    [account, today],
  );

  const resetAll = useCallback(() => {
    // Reset re-reads too, so its revision always moves past every tab's copy.
    const result = dispatch({ type: "reset" });
    setRecovered(false);
    if (result === "refused") {
      clearSaved();
      setWorkspace(makeDemo(today));
    }
  }, [dispatch, today]);

  return { workspace, loaded, persistent, recovered, synced, dismissSynced: () => setSynced(null), dispatch, resetAll };
}
