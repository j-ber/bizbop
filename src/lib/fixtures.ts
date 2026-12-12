import { day, type Brief, type Workspace } from "./contracts";

export const shops = { bakery: "Pecan Porch Bakes", florist: "Juniper Stem Studio" };

export function austinToday(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Chicago", year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(now);
  return ["year", "month", "day"].map(k => parts.find(p => p.type === k)?.value).join("-");
}

export function sampleBrief(today: string): Brief {
  const date = new Date(day.parse(today));
  date.setUTCDate(date.getUTCDate() + 7);
  return {
    guests: 12, budgetCents: 10000, date: date.toISOString().slice(0, 10),
    pickupTime: "11:00", area: "East Austin", wantsCake: true, wantsFlowers: true,
    fulfillment: "pickup",
  };
}

export function makeDemo(today: string): Workspace {
  const { date, pickupTime } = sampleBrief(today);
  const terms = { date, pickupTime, leadDays: 2, handoffConfirmed: true, pickupShopId: "bakery" } as const;
  return {
    version: 1, revision: 0, brief: null, minContributionCents: 1000,
    requestedRevision: null, approvals: { bakery: null, florist: null },
    excludedShopIds: [], activity: [],
    offers: [
      { ...terms, id: "cake12", shopId: "bakery", name: "Birthday cake serving 12",
        serves: 12, priceCents: 6400, floorCents: 6000, variableCostCents: null, available: 2 },
      { ...terms, id: "garden", shopId: "florist", name: "Garden bouquet",
        serves: null, priceCents: 3200, floorCents: 2800, variableCostCents: 1900, available: 1 },
      { ...terms, id: "petite", shopId: "florist", name: "Petite bouquet",
        serves: null, priceCents: 2400, floorCents: 2200, variableCostCents: 1400, available: 1 },
    ],
  };
}
