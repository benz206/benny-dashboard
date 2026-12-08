import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { api, type Me } from "@/lib/api";
import { requireSession } from "@/lib/guards";
import { loadResource } from "@/lib/load";
import { billingConfigured } from "@/lib/stripe";
import { formatDate, relativeTime } from "@/lib/format";
import { Panel, SectionHeading } from "@/components/ui/panel";
import { Stat } from "@/components/ui/stat";
import { Callout } from "@/components/ui/callout";
import { buttonVariants } from "@/components/ui/button";
import { ResourceError } from "@/components/dashboard/resource-error";
import { ManageBillingButton } from "@/components/billing/billing-buttons";

export const metadata: Metadata = { title: "Account" };

const TIER_NAMES: Record<Me["tier"], string> = { none: "Free", basic: "Basic", pro: "Pro", max: "Max" };

function planDetail(me: Me): string {
  if (me.tier === "none") return "No plan";
  if (me.tier_expires_at === null) return "Doesn't expire";
  return `Active until ${formatDate(me.tier_expires_at)}`;
}

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const session = await requireSession();
  const { checkout } = await searchParams;
  const result = await loadResource(() => api.me());

  if (!result.ok) {
    return <ResourceError eyebrow="Account" title="Account and billing" message={result.error} />;
  }

  const me = result.data;
  const guildNames = new Map(session.guilds.map((g) => [g.id, g.name]));
  const configured = billingConfigured();

  return (
    <div className="max-w-3xl space-y-8">
      <SectionHeading
        eyebrow="Account"
        title="Account and billing"
        description="Your plan, your server tokens and the servers you've powered with them."
      />

      {checkout === "success" ? (
        <Callout tone="success" title="Thanks for subscribing">
          Your plan can take a minute to show up here. Refresh if it hasn&rsquo;t yet.
        </Callout>
      ) : null}

      <div className="panel grid divide-line max-sm:divide-y sm:grid-cols-3 sm:divide-x">
        <Stat className="p-5" label="Plan" value={TIER_NAMES[me.tier]} sub={planDetail(me)} />
        <Stat
          className="p-5"
          label="Server tokens"
          value={`${me.tokens} / ${me.token_cap}`}
          sub={me.next_refill_at === null ? "Subscribe to get tokens" : `Refills ${relativeTime(me.next_refill_at)}`}
        />
        <Stat className="p-5" label="Powered servers" value={me.boosted_guilds.length} sub="Spent your tokens on" />
      </div>

      <Panel title="Billing" className="space-y-4 p-6">
        {configured ? (
          <div className="flex flex-wrap gap-2">
            {me.stripe_customer_id ? <ManageBillingButton /> : null}
            {!me.stripe_customer_id || me.tier === "none" ? (
              <Link href="/pricing" className={buttonVariants()}>
                Subscribe
              </Link>
            ) : null}
          </div>
        ) : (
          <Callout title="Billing isn't configured">
            Subscriptions aren&rsquo;t available yet. You can still redeem a premium key.
          </Callout>
        )}
        <p className="text-[0.8125rem] leading-relaxed text-ink-muted">
          Have a premium key? In any server with benny, send{" "}
          <code className="rounded bg-surface-2 px-1.5 py-0.5 font-mono text-xs text-ink-bright">
            premium activate &lt;key&gt;
          </code>{" "}
          with that server&rsquo;s prefix. If you also subscribe, the higher of the two plans applies.
        </p>
      </Panel>

      <section className="space-y-2.5">
        <h2 className="text-sm font-semibold text-ink-bright">Servers you&rsquo;ve powered</h2>
        {me.boosted_guilds.length === 0 ? (
          <p className="rounded-md border border-dashed border-line px-4 py-6 text-center text-sm text-ink-faint">
            None yet. Open a server&rsquo;s Premium page to spend a token on it.
          </p>
        ) : (
          <div className="panel divide-y divide-line overflow-hidden">
            {me.boosted_guilds.map((boost) => {
              const name = guildNames.get(boost.guild_id);
              const row = (
                <>
                  <span className="min-w-0 flex-1 truncate text-sm font-medium text-ink-bright">
                    {name ?? <span className="font-mono text-ink-muted">{boost.guild_id}</span>}
                  </span>
                  <span className="shrink-0 text-[0.8125rem] text-ink-muted">
                    Powered until {formatDate(boost.premium_until)}
                  </span>
                </>
              );
              if (!name) {
                return (
                  <div key={boost.guild_id} className="flex items-center gap-4 px-4 py-3">
                    {row}
                  </div>
                );
              }
              return (
                <Link
                  key={boost.guild_id}
                  href={`/dashboard/${boost.guild_id}/premium`}
                  className="group flex items-center gap-4 px-4 py-3 transition-colors hover:bg-surface-2/40"
                >
                  {row}
                  <ChevronRight
                    className="size-4 shrink-0 text-ink-faint transition-colors group-hover:text-ink-bright"
                    aria-hidden
                  />
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
