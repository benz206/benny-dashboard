import type Stripe from "stripe";
import { api, BennyApiError } from "@/lib/api";
import { isSnowflake } from "@/lib/validation";
import { PAID_TIERS, billingConfigured, stripe, tierForPrice, type PaidTier } from "@/lib/stripe";

const EXPIRY_BUFFER_SECS = 2 * 24 * 60 * 60;

type Target =
  | { kind: "ignore" }
  | { kind: "invalid"; reason: string }
  | { kind: "sync"; customerId: string; userId: string };
type Entitlement = { tier: PaidTier; expiresAt: number };

function customerIdOf(customer: string | Stripe.Customer | Stripe.DeletedCustomer | null): string | null {
  if (customer === null) return null;
  return typeof customer === "string" ? customer : customer.id;
}

function syncTarget(source: string, customerId: string | null, userId: string | null | undefined): Target {
  if (!customerId) return { kind: "invalid", reason: `${source} has no customer` };
  if (!userId || !isSnowflake(userId)) return { kind: "invalid", reason: `${source} has no valid Discord user id` };
  return { kind: "sync", customerId, userId };
}

function targetOf(event: Stripe.Event): Target {
  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object;
      if (session.mode !== "subscription") return { kind: "ignore" };
      return syncTarget(`Checkout session ${session.id}`, customerIdOf(session.customer), session.client_reference_id);
    }
    case "customer.subscription.created":
    case "customer.subscription.updated":
    case "customer.subscription.deleted": {
      const subscription = event.data.object;
      return syncTarget(
        `Subscription ${subscription.id}`,
        customerIdOf(subscription.customer),
        subscription.metadata.discord_user_id,
      );
    }
    default:
      return { kind: "ignore" };
  }
}

function paidThrough(subscription: Stripe.Subscription, item: Stripe.SubscriptionItem): number | null {
  if (subscription.pause_collection !== null) return null;
  if (subscription.status === "active" || subscription.status === "trialing") return item.current_period_end;
  if (subscription.status === "past_due") return item.current_period_start;
  return null;
}

function entitlementsOf(subscription: Stripe.Subscription): Entitlement[] {
  const entitlements: Entitlement[] = [];
  for (const item of subscription.items.data) {
    const through = paidThrough(subscription, item);
    if (through === null) continue;
    const tier = tierForPrice(item.price);
    if (!tier) {
      console.warn(
        `Subscription ${subscription.id} item ${item.id} uses price ${item.price.id}, which has no benny lookup key, so it grants no tier.`,
      );
      continue;
    }
    entitlements.push({ tier, expiresAt: through + EXPIRY_BUFFER_SECS });
  }
  return entitlements;
}

function outranks(a: Entitlement, b: Entitlement | null): boolean {
  if (!b) return true;
  const rankA = PAID_TIERS.indexOf(a.tier);
  const rankB = PAID_TIERS.indexOf(b.tier);
  if (rankA !== rankB) return rankA > rankB;
  return a.expiresAt > b.expiresAt;
}

async function currentEntitlement(customerId: string, userId: string): Promise<Entitlement | null> {
  const subscriptions = await stripe().subscriptions.list({ customer: customerId, limit: 100 });
  let best: Entitlement | null = null;
  for (const subscription of subscriptions.data) {
    if (subscription.metadata.discord_user_id !== userId) continue;
    for (const entitlement of entitlementsOf(subscription)) {
      if (outranks(entitlement, best)) best = entitlement;
    }
  }
  return best;
}

export async function POST(request: Request): Promise<Response> {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret || !billingConfigured()) {
    console.error("Stripe webhook received but STRIPE_WEBHOOK_SECRET or STRIPE_SECRET_KEY is not set.");
    return new Response("Webhook isn't configured.", { status: 500 });
  }
  const signature = request.headers.get("stripe-signature");
  if (!signature) return new Response("Missing Stripe-Signature header.", { status: 400 });

  let event: Stripe.Event;
  try {
    event = await stripe().webhooks.constructEventAsync(await request.text(), signature, secret);
  } catch (error) {
    const reason = error instanceof Error ? error.message : "unknown error";
    console.warn(`Rejected a Stripe webhook that failed signature verification: ${reason}`);
    return new Response("Invalid signature.", { status: 400 });
  }

  const target = targetOf(event);
  if (target.kind === "ignore") return new Response(null, { status: 204 });
  if (target.kind === "invalid") {
    console.error(`Ignoring Stripe event ${event.id} (${event.type}): ${target.reason}.`);
    return new Response(`Ignored: ${target.reason}.`, { status: 200 });
  }

  try {
    const asOf = Math.floor(Date.now() / 1000);
    const entitlement = await currentEntitlement(target.customerId, target.userId);
    await api.syncBilling(target.userId, {
      tier: entitlement?.tier ?? "none",
      expires_at: entitlement?.expiresAt ?? null,
      stripe_customer_id: target.customerId,
      as_of: asOf,
    });
    return new Response(null, { status: 204 });
  } catch (error) {
    if (error instanceof BennyApiError && (error.status === 400 || error.status === 403)) {
      console.error(`benny refused Stripe event ${event.id} (${event.type}) for good: ${error.message}`);
      return new Response("benny refused this update.", { status: 200 });
    }
    console.error(`Could not sync Stripe event ${event.id} (${event.type}) to benny.`, error);
    return new Response("Billing sync failed.", { status: 500 });
  }
}
