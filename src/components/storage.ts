// Saved workspace for every account tab in one browser. Only this key is ever read, written or removed.
// The caller supplies the validator from the shared contract, so nothing unvalidated is trusted.

export const STORAGE_KEY = "bizbop.austin.v1";
const KEY = STORAGE_KEY;

export type Loaded<T> = {
  value: T | null;
  // False when the browser denies storage. The app then runs for this session only.
  persistent: boolean;
  // True when something was stored but failed to parse or validate.
  corrupted: boolean;
};

export function loadSaved<T>(validate: (raw: unknown) => T | null): Loaded<T> {
  let raw: string | null;
  try {
    raw = window.localStorage.getItem(KEY);
  } catch {
    return { value: null, persistent: false, corrupted: false };
  }
  if (raw === null) return { value: null, persistent: true, corrupted: false };

  try {
    const value = validate(JSON.parse(raw));
    return { value, persistent: true, corrupted: value === null };
  } catch {
    return { value: null, persistent: true, corrupted: true };
  }
}

// Returns false when the write was refused, so the caller can show session-only mode.
export function save(value: unknown): boolean {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function clearSaved(): boolean {
  try {
    window.localStorage.removeItem(KEY);
    return true;
  } catch {
    return false;
  }
}
