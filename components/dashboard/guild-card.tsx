import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { DiscordGuild } from "@/types/next-auth";
import { guildIconUrl, guildMonogram } from "@/lib/guilds";
import { buttonVariants } from "@/components/ui/button";

function GuildIcon({ guild }: { guild: DiscordGuild }) {
  const url = guildIconUrl(guild, 96);
  if (url) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={url} alt="" className="size-10 shrink-0 rounded-lg object-cover" />;
  }
  return (
    <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-surface-2 text-xs font-semibold text-ink-muted">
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
  const inner = (
    <>
      <GuildIcon guild={guild} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-ink-bright">{guild.name}</p>
        <p className="mt-0.5 text-xs text-ink-faint">{guild.owner ? "Owner" : "Manager"}</p>
      </div>
    </>
  );

  if (href) {
    return (
      <Link href={href} className="group panel card-hover flex items-center gap-3 p-3.5">
        {inner}
        <ChevronRight
          className="size-4 shrink-0 text-ink-faint transition-colors group-hover:text-ink-bright"
          aria-hidden
        />
      </Link>
    );
  }

  return (
    <div className="panel flex items-center gap-3 p-3.5">
      {inner}
      {inviteUrl ? (
        <a
          href={inviteUrl}
          target="_blank"
          rel="noreferrer"
          className={buttonVariants({ variant: "secondary", size: "sm" })}
        >
          Add benny
        </a>
      ) : (
        <span className="text-xs text-ink-faint">Invites off</span>
      )}
    </div>
  );
}
