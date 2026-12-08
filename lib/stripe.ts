import "server-only";

import Stripe from "stripe";
import { unstable_cache } from "next/cache";

export const PAID_TIERS = ["basic", "pro", "max"] as const;
export type PaidTier = (typeof PAID_TIERS)[number];

const PRICE_ENV: Record<PaidTier, string> = {
  basic: "STRIPE_PRICE_BASIC",
  pro: "STRIPE_PRICE_PRO",
  max: "STRIPE_PRICE_MAX",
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

export function priceIdFor(tier: PaidTier): string {
  const name = PRICE_ENV[tier];
  const id = process.env[name];
  if (!id) throw new Error(`Billing isn't configured: set ${name}.`);
  return id;
}

export function tierForPrice(priceId: string): PaidTier | null {
  return PAID_TIERS.find((tier) => process.env[PRICE_ENV[tier]] === priceId) ?? null;
}

export type TierPrice = { tier: PaidTier; amount: string; interval: string };

const retrievePrice = unstable_cache(
  async (priceId: string) => {
    const price = await stripe().prices.retrieve(priceId);
    if (price.unit_amount === null || !price.recurring) {
      throw new Error(`Stripe price ${priceId} must be a recurring price with a fixed amount.`);
    }
    return { unitAmount: price.unit_amount, currency: price.currency, interval: price.recurring.interval };
  },
  ["stripe-price"],
  { revalidate: 3600 },
);

export async function tierPrices(): Promise<TierPrice[]> {
  return Promise.all(
    PAID_TIERS.map(async (tier) => {
      const price = await retrievePrice(priceIdFor(tier));
      const format = new Intl.NumberFormat("en-US", { style: "currency", currency: price.currency });
      const digits = format.resolvedOptions().maximumFractionDigits ?? 2;
      return { tier, amount: format.format(price.unitAmount / 10 ** digits), interval: price.interval };
    }),
  );
}
