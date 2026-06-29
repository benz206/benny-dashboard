import Link from "next/link";
import { requireManageableGuild } from "@/lib/guards";
import { guildIconUrl, guildMonogram } from "@/lib/guilds";
import { GuildNav } from "@/components/dashboard/guild-nav";

export default async function GuildLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ guildId: string }>;
}) {
  const { guildId } = await params;
  const { guild } = await requireManageableGuild(guildId);
  const icon = guildIconUrl(guild, 64);

  return (
    <div className="grid gap-10 lg:grid-cols-[220px_1fr]">
      <aside className="lg:sticky lg:top-24 lg:h-fit">
        <Link
          href="/dashboard"
          className="mb-5 inline-flex items-center gap-1.5 font-mono text-xs text-ink-faint transition-colors hover:text-ink-muted"
        >
          <span aria-hidden>←</span> all servers
        </Link>

        <div className="mb-6 flex items-center gap-3">
          {icon ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={icon} alt="" className="size-10 rounded-lg border border-line object-cover" />
          ) : (
            <span className="grid size-10 place-items-center rounded-lg border border-line bg-surface-2 font-display text-xs font-bold text-ink-muted">
              {guildMonogram(guild.name)}
            </span>
          )}
          <div className="min-w-0">
            <p className="truncate font-display text-sm font-semibold text-ink-bright">
              {guild.name}
            </p>
            <p className="font-mono text-[0.625rem] text-ink-faint">
              {guild.owner ? "owner" : "manager"}
            </p>
          </div>
        </div>

        <GuildNav guildId={guildId} />
      </aside>

      <div className="min-w-0">{children}</div>
    </div>
  );
}
