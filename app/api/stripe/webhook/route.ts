import type Stripe from "stripe";
import { api } from "@/lib/api";
import { isSnowflake } from "@/lib/validation";
import { PAID_TIERS, billingConfigured, stripe, tierForPrice, type PaidTier } from "@/lib/stripe";

const EXPIRY_BUFFER_SECS = 2 * 24 * 60 * 60;

type SyncTarget = { customerId: string; userId: string | null };
type Entitlement = { tier: PaidTier; expiresAt: number };

function customerIdOf(customer: string | Stripe.Customer | Stripe.DeletedCustomer | null): string | null {
  if (customer === null) return null;
  return typeof customer === "string" ? customer : customer.id;
}

function syncTarget(event: Stripe.Event): SyncTarget | null {
  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object;
      if (session.mode !== "subscription") return null;
      const customerId = customerIdOf(session.customer);
      if (!customerId) throw new Error(`Checkout session ${session.id} completed without a customer.`);
      return { customerId, userId: session.client_reference_id };
    }
    case "customer.subscription.created":
    case "customer.subscription.updated":
    case "customer.subscription.deleted": {
      const subscription = event.data.object;
      const customerId = customerIdOf(subscription.customer);
      if (!customerId) throw new Error(`Subscription ${subscription.id} has no customer.`);
      return { customerId, userId: subscription.metadata.discord_user_id ?? null };
    }
    default:
      return null;
  }
}

function entitlementOf(subscription: Stripe.Subscription): Entitlement | null {
  const [item, ...extra] = subscription.items.data;
  if (!item || extra.length > 0) {
    throw new Error(`Subscription ${subscription.id} must have exactly one item.`);
  }
  let paidThrough: number;
  if (subscription.status === "active" || subscription.status === "trialing") {
    paidThrough = item.current_period_end;
  } else if (subscription.status === "past_due") {
    paidThrough = item.current_period_start;
  } else {
    return null;
  }
  const tier = tierForPrice(item.price.id);
  if (!tier) {
    throw new Error(
      `Subscription ${subscription.id} uses price ${item.price.id}, which is not STRIPE_PRICE_BASIC, STRIPE_PRICE_PRO or STRIPE_PRICE_MAX.`,
    );
  }
  return { tier, expiresAt: paidThrough + EXPIRY_BUFFER_SECS };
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
    const entitlement = entitlementOf(subscription);
    if (entitlement && outranks(entitlement, best)) best = entitlement;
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
    console.warn("Rejected a Stripe webhook that failed signature verification.", error);
    return new Response("Invalid signature.", { status: 400 });
  }

  try {
    const target = syncTarget(event);
    if (!target) return new Response(null, { status: 204 });
    const { customerId, userId } = target;
    if (!userId || !isSnowflake(userId)) {
      console.error(`Stripe event ${event.id} (${event.type}) has no valid Discord user id.`);
      return new Response("No Discord user id on this event.", { status: 422 });
    }

    const entitlement = await currentEntitlement(customerId, userId);
    await api.syncBilling(userId, {
      tier: entitlement?.tier ?? "none",
      expires_at: entitlement?.expiresAt ?? null,
      stripe_customer_id: customerId,
      as_of: event.created,
    });
    return new Response(null, { status: 204 });
  } catch (error) {
    console.error(`Could not sync Stripe event ${event.id} (${event.type}) to benny.`, error);
    return new Response("Billing sync failed.", { status: 500 });
  }
}
