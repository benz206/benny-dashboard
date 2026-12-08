import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { api, BennyApiError } from "@/lib/api";
import { getAdvancedMode } from "@/lib/preferences";
import { automodPresetOf } from "@/lib/defaults";
import { powerStatus } from "@/lib/premium";
import { SectionHeading } from "@/components/ui/panel";
import { ChevronRight, Gem } from "lucide-react";
import { Badge, StatusDot } from "@/components/ui/badge";
import { Stat } from "@/components/ui/stat";
import { Callout } from "@/components/ui/callout";
import { cn } from "@/components/ui/cn";
import { MODULE_GROUPS } from "@/components/dashboard/modules";
import { ChannelName } from "@/components/dashboard/directory";
import { SetupChecklist } from "./setup-checklist";

export default async function GuildOverviewPage({
  params,
}: {
  params: Promise<{ guildId: string }>;
}) {
  const { guildId } = await params;

  let overview;
  let tagCount: number | null = null;
  try {
    const [ov, tags] = await Promise.all([
      api.overview(guildId),
      api.listTags(guildId).catch(() => null),
    ]);
    overview = ov;
    tagCount = tags ? tags.tags.length : null;
  } catch (error) {
    if (error instanceof BennyApiError && error.status === 404) notFound();
    return (
      <div className="space-y-8">
        <SectionHeading eyebrow="Overview" title="Server overview" />
        <Callout tone="danger" title="Could not load this server">
          {error instanceof BennyApiError ? error.message : "Unexpected error."}
        </Callout>
      </div>
    );
  }

  const {
    prefixes,
    welcome,
    goodbye,
    logging,
    sentinel,
    roles,
    moderation,
    levels,
    starboard,
    automod,
    music,
    premium,
  } = overview;

  const advanced = await getAdvancedMode();
  const loggingReady = logging.enabled && Boolean(logging.webhook_url);
  const welcomeReady = welcome.enabled && Boolean(welcome.channel_id);
  const automodReady = automod.enabled && Boolean(automod.log_channel_id);
  const showChecklist = !advanced && !(loggingReady && welcomeReady && automodReady);
  const automodMode = advanced ? automod.punishment : (automodPresetOf(automod)?.label ?? "Custom");

  const toggles = [
    welcome.enabled,
    goodbye.enabled,
    logging.enabled,
    sentinel.enabled,
    automod.enabled,
    levels.enabled,
    starboard.enabled,
  ];
  const enabledCount = toggles.filter(Boolean).length;

  const base = `/dashboard/${guildId}`;
  const power = powerStatus(premium);

  const rows: Record<string, { status: Status; detail: ReactNode }> = {
    prefixes: {
      status: { on: prefixes.prefixes.length > 0, label: `${prefixes.prefixes.length} set` },
      detail:
        prefixes.prefixes.length > 0 ? (
          <span className="flex flex-wrap gap-1">
            {prefixes.prefixes.slice(0, 6).map((p) => (
              <code
                key={p}
                className="rounded bg-surface-2 px-1.5 py-0.5 font-mono text-xs text-ink-bright"
              >
                {p}
              </code>
            ))}
          </span>
        ) : (
          "Using the global default"
        ),
    },
    roles: {
      status: { on: roles.autoroles.length > 0 || roles.sticky_enabled, label: `${roles.autoroles.length} autoroles` },
      detail: roles.sticky_enabled ? "Sticky roles on" : "Sticky roles off",
    },
    tags: {
      status: { on: Boolean(tagCount), label: tagCount === null ? "Unavailable" : `${tagCount} tags` },
      detail: "Custom TagScript responders",
    },
    welcome: {
      status: enabled(welcome.enabled),
      detail: welcome.channel_id ? <>Posts to <ChannelName id={welcome.channel_id} /></> : "No channel set",
    },
    goodbye: {
      status: enabled(goodbye.enabled),
      detail: goodbye.channel_id ? <>Posts to <ChannelName id={goodbye.channel_id} /></> : "No channel set",
    },
    logging: {
      status: enabled(logging.enabled),
      detail: logging.webhook_url ? "Webhook configured" : "No webhook set",
    },
    levels: {
      status: enabled(levels.enabled),
      detail: advanced ? (
        `${levels.xp_min}–${levels.xp_max} XP every ${levels.cooldown_secs}s`
      ) : (
        <LevelUpDetail announce={levels.announce} channelId={levels.levelup_channel_id ?? null} />
      ),
    },
    starboard: {
      status: enabled(starboard.enabled),
      detail: (
        <>
          {starboard.emoji} × {starboard.threshold}
          {starboard.channel_id ? (
            <>
              {" "}into <ChannelName id={starboard.channel_id} />
            </>
          ) : (
            " · no channel"
          )}
        </>
      ),
    },
    giveaways: {
      status: { on: false, label: "Manual" },
      detail: "Started with /giveaway, ended early from here",
    },
    sentinel: {
      status: enabled(sentinel.enabled),
      detail:
        [sentinel.delete_flagged && "Deletes flagged", sentinel.decancer.enabled && "Decancer"]
          .filter(Boolean)
          .join(" · ") || "Flag only",
    },
    automod: {
      status: {
        on: automod.enabled,
        label: automod.enabled ? `On · ${automodMode}` : "Off",
      },
      detail:
        [automod.anti_invite && "Invites", automod.anti_link && "Links", automod.raid_enabled && "Anti-raid"]
          .filter(Boolean)
          .join(" · ") || "No filters",
    },
    moderation: {
      status: { on: Boolean(moderation.mute_role_id), label: moderation.mute_role_id ? "Mute role set" : "No mute role" },
      detail: "Case log, warn policy and active infractions",
    },
    music: {
      status: {
        on: music.connected,
        live: music.playing,
        label: !music.available
          ? "Unavailable"
          : music.connected
            ? music.paused
              ? "Paused"
              : "Playing"
            : "Not in voice",
      },
      detail: music.now_playing ? music.now_playing.title : "Nothing loaded",
    },
  };

  return (
    <div className="space-y-8">
      <SectionHeading
        eyebrow="Overview"
        title="Server overview"
        description="The current state of every benny module for this server. Open a module to make changes."
      />

      {music.connected && music.now_playing ? (
        <Link
          href={`${base}/music`}
          className="group panel card-hover flex items-center gap-4 px-5 py-4"
        >
          <StatusDot state={music.paused ? "idle" : "signal"} pulse={!music.paused} />
          <div className="min-w-0 flex-1">
            <p className="text-xs text-ink-faint">{music.paused ? "Paused" : "Now playing"}</p>
            <p className="mt-0.5 truncate text-sm font-medium text-ink-bright">
              {music.now_playing.title}
              <span className="font-normal text-ink-faint"> · {music.now_playing.author}</span>
            </p>
          </div>
          <span className="shrink-0 text-xs text-ink-faint">
            {music.queue_length > 0 ? `${music.queue_length} queued` : "Last track"}
          </span>
          <ChevronRight className="size-4 text-ink-faint transition-colors group-hover:text-ink-bright" aria-hidden />
        </Link>
      ) : null}

      <div
        className={cn(
          "panel grid grid-cols-2 divide-line max-sm:gap-y-5 sm:divide-x",
          advanced && "sm:grid-cols-4",
        )}
      >
        <Stat
          className="p-5"
          label="Active modules"
          value={`${enabledCount}/${toggles.length}`}
          sub="With an on/off switch"
        />
        {advanced ? (
          <>
            <Stat
              className="p-5"
              label="Prefixes"
              value={prefixes.prefixes.length}
              sub={`of ${premium.limits.prefixes} max`}
            />
            <Stat
              className="p-5"
              label="Autoroles"
              value={roles.autoroles.length}
              sub={`of ${premium.limits.autoroles} max`}
            />
          </>
        ) : null}
        <Stat className="p-5" label="Tags" value={tagCount ?? "n/a"} sub="Custom responders" />
      </div>

      <Link href={`${base}/premium`} className="group panel card-hover flex items-center gap-4 px-5 py-4">
        <Gem className="size-4 shrink-0 text-signal" strokeWidth={1.75} aria-hidden />
        <div className="min-w-0 flex-1">
          <p className="text-xs text-ink-faint">Premium</p>
          <p className="mt-0.5 truncate text-sm text-ink-bright">{power.detail}</p>
        </div>
        <Badge tone={power.tone}>
          <StatusDot state={power.tone === "neutral" ? "off" : power.tone} className="size-1.5" />
          {power.label}
        </Badge>
        <ChevronRight className="size-4 text-ink-faint transition-colors group-hover:text-ink-bright" aria-hidden />
      </Link>

      {showChecklist ? (
        <SetupChecklist
          guildId={guildId}
          logging={loggingReady}
          welcome={welcomeReady}
          automod={automod}
          automodReady={automodReady}
          muteRole={Boolean(moderation.mute_role_id)}
          engagement={levels.enabled || starboard.enabled}
        />
      ) : null}

      {MODULE_GROUPS.filter((group) => group.heading).map((group) => (
        <section key={group.heading} className="space-y-2.5">
          <h2 className="text-sm font-semibold text-ink-bright">{group.heading}</h2>
          <div className="panel divide-y divide-line overflow-hidden">
            {group.items.map((item) => {
              const row = rows[item.slug];
              const Icon = item.icon;
              return (
                <Link
                  key={item.slug}
                  href={`${base}/${item.slug}`}
                  className="group grid grid-cols-[auto_1fr_auto] items-center gap-x-4 gap-y-1 px-4 py-3 transition-colors hover:bg-surface-2/40 sm:grid-cols-[auto_9rem_1fr_auto]"
                >
                  <span className="grid size-8 place-items-center rounded-md bg-surface-2/70">
                    <Icon className="size-4 text-ink-muted" strokeWidth={1.75} aria-hidden />
                  </span>
                  <span className="text-sm font-medium text-ink-bright">{item.label}</span>
                  <span className="col-start-2 min-w-0 truncate text-[0.8125rem] text-ink-muted sm:col-start-auto">
                    {row.detail}
                  </span>
                  <span className="col-start-3 row-span-2 row-start-1 flex items-center gap-3 sm:col-start-auto sm:row-span-1">
                    <StatusPill status={row.status} />
                    <ChevronRight
                      className="size-4 text-ink-faint transition-colors group-hover:text-ink-bright"
                      aria-hidden
                    />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}

function LevelUpDetail({ announce, channelId }: { announce: boolean; channelId: string | null }) {
  if (!announce) return "Level-ups are not announced";
  if (!channelId) return "Announces where the member spoke";
  return (
    <>
      Announces in <ChannelName id={channelId} />
    </>
  );
}

type Status = { on: boolean; label: string; live?: boolean };

function enabled(on: boolean): Status {
  return { on, label: on ? "Enabled" : "Disabled" };
}

function StatusPill({ status }: { status: Status }) {
  return (
    <Badge tone={status.on ? (status.live ? "signal" : "online") : "neutral"}>
      <StatusDot
        state={status.on ? (status.live ? "signal" : "online") : "off"}
        pulse={status.on && status.live}
        className="size-1.5"
      />
      {status.label}
    </Badge>
  );
}
