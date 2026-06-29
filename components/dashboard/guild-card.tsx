import Link from "next/link";
import type { DiscordGuild } from "@/types/next-auth";
import { guildIconUrl, guildMonogram } from "@/lib/guilds";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/components/ui/cn";

function GuildIcon({ guild }: { guild: DiscordGuild }) {
  const url = guildIconUrl(guild, 96);
  if (url) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={url} alt="" className="size-12 rounded-lg border border-line object-cover" />;
  }
  return (
    <span className="grid size-12 place-items-center rounded-lg border border-line bg-surface-2 font-display text-sm font-bold text-ink-muted">
      {guildMonogram(guild.name)}
    </span>
  );
}

export function GuildCard({
  guild,
  href,
  inviteUrl,
}: {
  guild: DiscordGuild;
  href?: string;
  inviteUrl?: string;
}) {
  const managed = Boolean(href);
  const inner = (
    <>
      <div className="flex items-start justify-between gap-3">
        <GuildIcon guild={guild} />
        {managed ? (
          <Badge tone="online">
            <span className="size-1.5 rounded-full bg-online" /> active
          </Badge>
        ) : (
          <Badge tone="neutral">not added</Badge>
        )}
      </div>
      <div className="mt-4 min-w-0">
        <p className="truncate font-display text-base font-semibold text-ink-bright">{guild.name}</p>
        <p className="mt-0.5 font-mono text-[0.6875rem] text-ink-faint">{guild.id}</p>
      </div>
    </>
  );

  if (managed && href) {
    return (
      <Link
        href={href}
        className={cn(
          "group panel flex flex-col p-5 transition-colors",
          "hover:border-line-strong hover:bg-surface-2",
        )}
      >
        {inner}
        <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-signal transition-transform group-hover:translate-x-0.5">
          Manage <span aria-hidden>→</span>
        </span>
      </Link>
    );
  }

  return (
    <div className="panel flex flex-col p-5">
      {inner}
      {inviteUrl ? (
        <a
          href={inviteUrl}
          target="_blank"
          rel="noreferrer"
          className={buttonVariants({ variant: "secondary", size: "sm", className: "mt-5" })}
        >
          Add benny
        </a>
      ) : (
        <p className="mt-5 text-xs text-ink-faint">
          Set the bot client id to enable invites.
        </p>
      )}
    </div>
  );
}
