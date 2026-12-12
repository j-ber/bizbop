import { z } from "zod";

export const day = z.iso.date();
export const time = z.iso.time({ precision: -1 });
const count = z.int().nonnegative();
const positive = z.int().positive();
const shop = z.enum(["bakery", "florist"]);
const item = z.enum(["cake12", "garden", "petite"]);
export type ShopId = z.infer<typeof shop>;
export type OfferId = z.infer<typeof item>;

export const briefSchema = z.object({
  guests: positive, budgetCents: positive, date: day, pickupTime: time,
  area: z.string().trim().min(1).max(100), wantsCake: z.boolean(),
  wantsFlowers: z.boolean(), fulfillment: z.enum(["pickup", "delivery"]),
});
export type Brief = z.infer<typeof briefSchema>;

export const offerSchema = z.object({
  id: item, shopId: shop, name: z.string().min(1), priceCents: positive,
  floorCents: positive, available: count, date: day, pickupTime: time,
  pickupShopId: shop, leadDays: count, handoffConfirmed: z.boolean(),
  serves: positive.nullable(), variableCostCents: count.nullable(),
});
export type Offer = z.infer<typeof offerSchema>;
const patch = offerSchema.pick({
  floorCents: true, available: true, handoffConfirmed: true, variableCostCents: true,
}).partial().strict();
export const eventSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("confirm"), brief: briefSchema, revision: count.optional() }),
  z.object({ type: z.literal("updateOffer"), shopId: shop, offerId: item, patch, revision: count }),
  z.object({ type: z.literal("setGoal"), minContributionCents: count, revision: count }),
  z.object({ type: z.literal("request"), revision: count }),
  z.object({ type: z.literal("approve"), shopId: shop, revision: count }),
  z.object({ type: z.literal("decline"), shopId: shop, revision: count }),
  z.object({ type: z.literal("reset"), revision: count.optional() }),
]);
export type BundleEvent = z.infer<typeof eventSchema>;
export const workspaceSchema = z.object({
  version: z.literal(1), revision: count, brief: briefSchema.nullable(),
  offers: z.array(offerSchema).length(3).refine(offers =>
    new Set(offers.map(o => o.id)).size === 3 &&
    offers.every(o => o.shopId === (o.id === "cake12" ? "bakery" : "florist"))),
  minContributionCents: count, excludedShopIds: z.array(shop).max(2),
  requestedRevision: count.nullable(),
  // Optional so old demos still load. A request without captured terms needs fresh review.
  requestedTerms: z.string().optional(),
  approvals: z.object({ bakery: count.nullable(), florist: count.nullable() }),
  activity: z.array(z.object({
    at: z.iso.datetime(), revision: count, event: z.string().max(30), shopId: shop.nullable(),
  })).max(20),
}).refine(w => (w.requestedRevision === null || w.requestedRevision === w.revision)
  && Object.values(w.approvals).every(r => r === null || r === w.requestedRevision));
export type Workspace = z.infer<typeof workspaceSchema>;
export type Plan = {
  status: "edit" | "blocked" | "proposed" | "pending" | "ready";
  revision: number; offerIds: OfferId[]; previewOfferIds: OfferId[];
  subtotalCents: number | null; remainingCents: number | null;
  reasons: string[]; gap: "cake" | "flowers" | "budget" | "pickup" | null;
  allowanceCents: number | null;
};

export function parseMoney(value: string): number | null {
  const match = /^([0-9]+)(?:\.([0-9]{1,2}))?$/.exec(value.trim());
  if (!match) return null;
  const result = Number(match[1] + (match[2] ?? "").padEnd(2, "0"));
  return Number.isSafeInteger(result) ? result : null;
}

export function parseBriefFields(fields: {
  guests: string; budget: string; date: string; pickupTime: string; area: string;
  wantsCake: boolean; wantsFlowers: boolean; fulfillment?: "pickup" | "delivery" | null;
}) {
  // Only the manual pickup form omits fulfillment. Parsed unknowns stay null.
  return briefSchema.safeParse({
    fulfillment: "pickup", ...fields, budgetCents: parseMoney(fields.budget),
    guests: /^\d+$/.test(fields.guests.trim()) ? Number(fields.guests) : null,
  });
}

export const discoverSchema = z.object({
  category: z.enum(["cake", "flowers"]), area: z.literal("East Austin"),
  date: day, pickupTime: time, maxItemCents: positive, guests: positive.optional(),
}).strict().refine(data => data.category === "cake" || data.guests === undefined);
export type Discovery = z.infer<typeof discoverSchema>;
