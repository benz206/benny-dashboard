import "server-only";

import Stripe from "stripe";
import { unstable_cache } from "next/cache";

export const PAID_TIERS = ["basic", "pro", "max"] as const;
export type PaidTier = (typeof PAID_TIERS)[number];

const LOOKUP_KEYS: Record<PaidTier, string> = {
  basic: "benny_basic",
  pro: "benny_pro",
  max: "benny_max",
};

let client: Stripe | null = null;

export function billingConfigured(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY);
}

export function stripe(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("Billing isn't configured: set STRIPE_SECRET_KEY.");
  client ??= new Stripe(key);
  return client;
}

export function isPaidTier(value: string): value is PaidTier {
  return PAID_TIERS.some((tier) => tier === value);
}

export function tierForPrice(price: Stripe.Price): PaidTier | null {
  return PAID_TIERS.find((tier) => LOOKUP_KEYS[tier] === price.lookup_key) ?? null;
}

export async function priceIdFor(tier: PaidTier): Promise<string> {
  const { data } = await stripe().prices.list({ lookup_keys: [LOOKUP_KEYS[tier]], active: true, limit: 1 });
  const [price] = data;
  if (!price) throw new Error(`No active Stripe price has the lookup key ${LOOKUP_KEYS[tier]}.`);
  return price.id;
}

export type TierPrice = { tier: PaidTier; amount: string; interval: string };

const listTierPrices = unstable_cache(
  async () => {
    const { data } = await stripe().prices.list({ lookup_keys: Object.values(LOOKUP_KEYS), active: true });
    return PAID_TIERS.map((tier) => {
      const price = data.find((p) => p.lookup_key === LOOKUP_KEYS[tier]);
      if (!price) throw new Error(`No active Stripe price has the lookup key ${LOOKUP_KEYS[tier]}.`);
      if (price.unit_amount === null || !price.recurring) {
        throw new Error(`Stripe price ${price.id} must be a recurring price with a fixed amount.`);
      }
      return { tier, unitAmount: price.unit_amount, currency: price.currency, interval: price.recurring.interval };
    });
  },
  ["stripe-tier-prices"],
  { revalidate: 3600 },
);

export async function tierPrices(): Promise<TierPrice[]> {
  const prices = await listTierPrices();
  return prices.map(({ tier, unitAmount, currency, interval }) => {
    const format = new Intl.NumberFormat("en-US", { style: "currency", currency });
    const digits = format.resolvedOptions().maximumFractionDigits ?? 2;
    return { tier, amount: format.format(unitAmount / 10 ** digits), interval };
  });
}
