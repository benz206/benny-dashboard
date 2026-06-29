import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import { api, BennyApiError } from "@/lib/api";
import { botInviteUrl } from "@/lib/guilds";
import { SectionHeading } from "@/components/ui/panel";
import { GuildCard } from "@/components/dashboard/guild-card";
import { EmptyState } from "@/components/ui/empty";
import { Callout } from "@/components/ui/callout";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = { title: "Servers" };

export default async function GuildPickerPage() {
  const session = await auth();
  const manageable = session?.guilds ?? [];
  const clientId = process.env.NEXT_PUBLIC_DISCORD_CLIENT_ID;

  // Which of the user's manageable guilds is benny actually in?
  let botGuildIds: Set<string> | null = null;
  let apiError: string | null = null;
  try {
    const { guild_ids } = await api.guildIds();
    botGuildIds = new Set(guild_ids);
  } catch (error) {
    apiError = error instanceof BennyApiError ? error.message : "Could not reach benny.";
  }

  const managed = botGuildIds
    ? manageable.filter((g) => botGuildIds!.has(g.id))
    : [];
  const available = botGuildIds
    ? manageable.filter((g) => !botGuildIds!.has(g.id))
    : manageable;

  return (
    <div className="space-y-12">
      <SectionHeading
        eyebrow="Guild registry"
        title="Your servers"
        description="Servers where you hold Manage Server. Open one benny already runs in, or add benny to a new one."
      />

      {apiError ? (
        <Callout tone="danger" title="benny is unreachable">
          {apiError} Configuration changes are unavailable until the connection is restored.
        </Callout>
      ) : null}

      {manageable.length === 0 ? (
        <EmptyState
          title="No manageable servers"
          description="You need the Manage Server permission in a Discord server before it shows up here. Try another account or ask an admin."
          action={
            <a
              href="https://discord.com/app"
              target="_blank"
              rel="noreferrer"
              className={buttonVariants({ variant: "secondary", size: "sm" })}
            >
              Open Discord
            </a>
          }
        />
      ) : (
        <>
          <section className="space-y-5">
            <div className="flex items-center gap-3">
              <h3 className="eyebrow text-ink-muted">Managed · {managed.length}</h3>
              <hr className="rule-fade flex-1" />
            </div>
            {managed.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {managed.map((g) => (
                  <GuildCard key={g.id} guild={g} href={`/dashboard/${g.id}`} />
                ))}
              </div>
            ) : (
              <p className="text-sm text-ink-faint">
                benny isn&rsquo;t in any of your servers yet. Add it from the list below.
              </p>
            )}
          </section>

          {available.length > 0 ? (
            <section className="space-y-5">
              <div className="flex items-center gap-3">
                <h3 className="eyebrow text-ink-muted">Available · {available.length}</h3>
                <hr className="rule-fade flex-1" />
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {available.map((g) => (
                  <GuildCard
                    key={g.id}
                    guild={g}
                    inviteUrl={clientId ? botInviteUrl(clientId, g.id) : undefined}
                  />
                ))}
              </div>
            </section>
          ) : null}
        </>
      )}
    </div>
  );
}
