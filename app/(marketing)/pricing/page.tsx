import type { Metadata } from "next";
import { Check } from "lucide-react";
import { auth } from "@/lib/auth";
import { billingConfigured, tierPrices, type PaidTier, type TierPrice } from "@/lib/stripe";
import { SignInButton } from "@/components/auth/auth-buttons";
import { CheckoutButton } from "@/components/billing/billing-buttons";
import { Callout } from "@/components/ui/callout";
import { Table, TBody, THead, Th, Td, Tr } from "@/components/ui/table";

export const metadata: Metadata = {
  title: "Pricing",
  description: "Server tokens for benny. Spend one to power a server with higher limits and logging filters.",
};

const TIERS: { tier: PaidTier; name: string; tokens: number; blurb: string }[] = [
  { tier: "basic", name: "Basic", tokens: 1, blurb: "Power the one server you run." },
  { tier: "pro", name: "Pro", tokens: 3, blurb: "Power a few servers, or keep one powered with room to spare." },
  { tier: "max", name: "Max", tokens: 5, blurb: "For people who run several communities." },
];

const CAPS: { label: string; free: number; powered: number }[] = [
  { label: "Command prefixes", free: 15, powered: 30 },
  { label: "Autoroles", free: 25, powered: 50 },
  { label: "Level rewards", free: 50, powered: 150 },
  { label: "Tags", free: 150, powered: 1500 },
  { label: "Music queue", free: 500, powered: 1500 },
];

const HOW_IT_WORKS = [
  "Any member of a server can spend a token on it, from the dashboard or with premium boost in Discord.",
  "One token powers a server for 30 days, plus a 1-day grace period. Spending another adds 30 more days.",
  "Your tokens refill every 30 days up to your plan's amount. Unspent tokens don't roll over.",
  "Have a premium key? Redeem it in Discord with premium activate instead of subscribing.",
];

async function loadPrices(): Promise<TierPrice[] | null> {
  try {
    return await tierPrices();
  } catch (error) {
    console.error("Could not load prices from Stripe.", error);
    return null;
  }
}

function TierAction({ tier, name, signedIn }: { tier: PaidTier; name: string; signedIn: boolean }) {
  if (!signedIn) return <SignInButton label="Sign in to subscribe" className="w-full" />;
  return <CheckoutButton tier={tier} label={`Get ${name}`} />;
}

export default async function PricingPage() {
  const session = await auth();
  const signedIn = Boolean(session?.user?.id);
  const configured = billingConfigured();
  const prices = configured ? await loadPrices() : null;

  return (
    <div className="mx-auto max-w-6xl px-6 pb-24 pt-16 sm:pt-20">
      <div className="max-w-2xl">
        <p className="text-sm font-medium text-signal">Pricing</p>
        <h1 className="mt-2 text-display font-semibold text-ink-bright">Power up your servers</h1>
        <p className="mt-4 text-lg leading-relaxed text-ink-muted">
          benny is free. A subscription gives you server tokens each month, and each token powers a
          server for 30 days with higher limits and logging filters.
        </p>
      </div>

      {configured ? null : (
        <Callout title="Billing isn't configured" className="mt-8">
          Subscriptions aren&rsquo;t available yet. You can still redeem a premium key in Discord.
        </Callout>
      )}
      {configured && !prices ? (
        <Callout tone="danger" className="mt-8">
          Prices are unavailable right now. Please try again later.
        </Callout>
      ) : null}

      <div className="mt-10 grid gap-3 md:grid-cols-3">
        {TIERS.map(({ tier, name, tokens, blurb }) => {
          const price = prices?.find((p) => p.tier === tier);
          return (
            <div key={tier} className="panel flex flex-col p-6">
              <h2 className="text-[0.9375rem] font-semibold text-ink-bright">{name}</h2>
              <p className="mt-4 flex items-baseline gap-1.5">
                <span className="text-3xl font-semibold tabular-nums tracking-tight text-ink-bright">
                  {price ? price.amount : "—"}
                </span>
                {price ? <span className="text-sm text-ink-faint">/ {price.interval}</span> : null}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-ink-muted">{blurb}</p>
              <ul className="mt-5 space-y-2 text-sm text-ink">
                <li className="flex gap-2">
                  <Check className="mt-0.5 size-4 shrink-0 text-signal" aria-hidden />
                  {tokens} server {tokens === 1 ? "token" : "tokens"} a month
                </li>
                <li className="flex gap-2">
                  <Check className="mt-0.5 size-4 shrink-0 text-signal" aria-hidden />
                  Power up to {tokens} {tokens === 1 ? "server" : "servers"} at a time
                </li>
              </ul>
              <div className="mt-auto pt-6">
                {price ? <TierAction tier={tier} name={name} signedIn={signedIn} /> : null}
              </div>
            </div>
          );
        })}
      </div>

      <section className="mt-20 grid gap-10 md:grid-cols-[0.9fr_1.1fr]">
        <div>
          <p className="text-sm font-medium text-signal">Powered servers</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-ink-bright">
            What a token unlocks
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-ink-muted">
            A powered server gets higher limits and per-event logging filters: choose which events
            are logged and ignore up to 50 channels.
          </p>
          <ul className="mt-6 space-y-2.5 text-sm leading-relaxed text-ink-muted">
            {HOW_IT_WORKS.map((line) => (
              <li key={line} className="flex gap-2">
                <Check className="mt-0.5 size-4 shrink-0 text-signal" aria-hidden />
                {line}
              </li>
            ))}
          </ul>
        </div>
        <Table>
          <THead>
            <tr>
              <Th>Limit</Th>
              <Th className="text-right">Free</Th>
              <Th className="text-right">Powered</Th>
            </tr>
          </THead>
          <TBody>
            {CAPS.map((cap) => (
              <Tr key={cap.label}>
                <Td className="text-ink-bright">{cap.label}</Td>
                <Td className="text-right tabular-nums text-ink-muted">{cap.free}</Td>
                <Td className="text-right font-medium tabular-nums text-ink-bright">{cap.powered}</Td>
              </Tr>
            ))}
            <Tr>
              <Td className="text-ink-bright">Logging filters</Td>
              <Td className="text-right text-ink-muted">—</Td>
              <Td className="text-right font-medium text-ink-bright">Events and channels</Td>
            </Tr>
          </TBody>
        </Table>
      </section>
    </div>
  );
}
