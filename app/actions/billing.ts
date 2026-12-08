"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { api } from "@/lib/api";
import { requireSession } from "@/lib/guards";
import { isSnowflake } from "@/lib/validation";
import { billingConfigured, isPaidTier, priceIdFor, stripe, type PaidTier } from "@/lib/stripe";

const LIVE_STATUSES = new Set(["active", "trialing", "past_due", "incomplete", "unpaid"]);

async function appOrigin(): Promise<string> {
  const origin = (await headers()).get("origin");
  if (!origin) throw new Error("The request has no Origin header to build Stripe return URLs from.");
  return origin;
}

async function portalUrl(customer: string, origin: string): Promise<string> {
  const portal = await stripe().billingPortal.sessions.create({
    customer,
    return_url: `${origin}/dashboard/account`,
  });
  return portal.url;
}

async function hasLiveSubscription(customer: string): Promise<boolean> {
  const subscriptions = await stripe().subscriptions.list({ customer, limit: 100 });
  return subscriptions.data.some((subscription) => LIVE_STATUSES.has(subscription.status));
}

async function customerFor(userId: string): Promise<string> {
  const { stripe_customer_id: stored } = await api.me();
  if (stored) return stored;
  if (!isSnowflake(userId)) throw new Error(`Refusing to look up a Stripe customer for user id ${userId}.`);

  const found = await stripe().customers.search({ query: `metadata['discord_user_id']:'${userId}'` });
  if (found.data.length > 0) {
    return found.data.reduce((oldest, customer) => (customer.created < oldest.created ? customer : oldest)).id;
  }
  const created = await stripe().customers.create(
    { metadata: { discord_user_id: userId } },
    { idempotencyKey: `customer:${userId}` },
  );
  return created.id;
}

async function checkoutUrl(userId: string, tier: PaidTier): Promise<string> {
  const origin = await appOrigin();
  const customer = await customerFor(userId);
  if (await hasLiveSubscription(customer)) return portalUrl(customer, origin);

  const session = await stripe().checkout.sessions.create({
    mode: "subscription",
    line_items: [{ price: await priceIdFor(tier), quantity: 1 }],
    customer,
    client_reference_id: userId,
    metadata: { discord_user_id: userId },
    subscription_data: { metadata: { discord_user_id: userId } },
    success_url: `${origin}/dashboard/account?checkout=success`,
    cancel_url: `${origin}/dashboard/account`,
  });
  if (!session.url) throw new Error(`Stripe returned checkout session ${session.id} without a URL.`);
  return session.url;
}

export async function startCheckout(tier: string): Promise<{ error: string }> {
  const session = await requireSession();
  if (!isPaidTier(tier)) return { error: "Choose Basic, Pro or Max." };
  if (!billingConfigured()) return { error: "Billing isn't configured." };

  let url: string;
  try {
    url = await checkoutUrl(session.user.id, tier);
  } catch (error) {
    console.error("Could not start a Stripe checkout.", error);
    return { error: "Could not start checkout. Please try again." };
  }
  redirect(url);
}

export async function openBillingPortal(): Promise<{ error: string }> {
  await requireSession();
  if (!billingConfigured()) return { error: "Billing isn't configured." };

  let url: string | null;
  try {
    const { stripe_customer_id: customer } = await api.me();
    url = customer ? await portalUrl(customer, await appOrigin()) : null;
  } catch (error) {
    console.error("Could not open the Stripe billing portal.", error);
    return { error: "Could not open billing. Please try again." };
  }
  if (!url) return { error: "You don't have a subscription yet." };
  redirect(url);
}
