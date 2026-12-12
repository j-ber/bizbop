// Seeded sample accounts. Each one is a fictional person or business with its own identity.
// Choosing an account is UI-level separation in one browser. It is not sign-in, access control
// or protection of private data: every account reads the same saved workspace on this device.

import { shops } from "@/lib/fixtures";

export type AccountId = "buyer" | "bakery" | "florist";

export const accountIds: AccountId[] = ["buyer", "bakery", "florist"];

export type Account = {
  id: AccountId;
  // Who is signed in.
  person: string;
  initials: string;
  // What they run, or who they are shopping as.
  business: string;
  kind: string;
  area: string;
  // One line on the account picker.
  pitch: string;
  // What this account can see, in plain words, for the picker.
  sees: string;
  // Accent used for the avatar only.
  tone: "peach" | "sage" | "plum";
};

export const accounts: Record<AccountId, Account> = {
  buyer: {
    id: "buyer",
    person: "Maya Ortiz",
    initials: "MO",
    business: "Maya Ortiz",
    kind: "Customer",
    area: "East Austin",
    pitch: "Planning a birthday for 12 and ordering a cake from Pecan Porch Bakes.",
    sees: "Shop offers, her own request and the proposal both shops review.",
    tone: "peach",
  },
  bakery: {
    id: "bakery",
    person: "Rosa Delgado",
    initials: "RD",
    business: shops.bakery,
    kind: "Bakery",
    area: "East Austin",
    pitch: "Celebration cakes with pickup on East Cesar Chavez. Wants to offer flowers without stocking them.",
    sees: "Her own cake terms, minimum payout and the requests that involve the bakery.",
    tone: "sage",
  },
  florist: {
    id: "florist",
    person: "Theo Nguyen",
    initials: "TN",
    business: shops.florist,
    kind: "Florist",
    area: "East Austin",
    pitch: "Wrapped bouquets from a small studio. Has spare capacity and a minimum he needs to keep per bouquet.",
    sees: "His own goal, private costs, bouquet stock and the opportunities his agent brings back.",
    tone: "plum",
  },
};

export function isAccountId(value: string): value is AccountId {
  return (accountIds as string[]).includes(value);
}

// One honest sentence, shown on the picker and in the account menu instead of on every screen.
export const disclosure =
  "Sample accounts for a product walkthrough. The people, shops, prices and requests are fictional. " +
  "Nothing is ordered, reserved, charged, published or sent. Accounts are separated on screen only, " +
  "not by sign-in, and share one saved workspace in this browser.";
