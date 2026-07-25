import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { api, BennyApiError } from "@/lib/api";
import { SectionHeading } from "@/components/ui/panel";
import { Badge, StatusDot } from "@/components/ui/badge";
import { Stat } from "@/components/ui/stat";
import { Callout } from "@/components/ui/callout";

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
  } = overview;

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

  return (
    <div className="space-y-10">
      <SectionHeading
        eyebrow="Overview"
        title="Server overview"
        description="The current state of every benny module for this server. Open a module to make changes."
      />

      {music.connected && music.now_playing ? (
        <Link
          href={`${base}/music`}
          className="group panel card-hover flex items-center gap-4 p-5"
        >
          <StatusDot state={music.paused ? "idle" : "signal"} pulse={!music.paused} />
          <div className="min-w-0 flex-1">
            <p className="eyebrow text-signal-deep">
              {music.paused ? "Paused" : "Now playing"}
            </p>
            <p className="mt-1 truncate text-sm text-ink-bright">
              {music.now_playing.title}
              <span className="text-ink-faint"> — {music.now_playing.author}</span>
            </p>
          </div>
          <span className="shrink-0 font-mono text-xs text-ink-faint">
            {music.queue_length > 0 ? `+${music.queue_length} queued` : "last track"}
          </span>
          <span className="text-ink-faint transition-transform group-hover:translate-x-0.5 group-hover:text-signal">
            →
          </span>
        </Link>
      ) : null}

      {/* snapshot strip */}
      <div className="panel grid grid-cols-2 gap-6 p-6 sm:grid-cols-4">
        <Stat
          label="Active modules"
          value={`${enabledCount}/${toggles.length}`}
          sub="welcome · goodbye · logging · sentinel · automod · levels · starboard"
        />
        <Stat label="Prefixes" value={prefixes.prefixes.length} sub="of 15 max" />
        <Stat label="Autoroles" value={roles.autoroles.length} sub="of 25 max" />
        <Stat label="Tags" value={tagCount ?? "n/a"} sub="custom responders" />
      </div>

      {/* module tiles */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Tile href={`${base}/prefixes`} index="01" name="Prefixes">
          {prefixes.prefixes.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {prefixes.prefixes.slice(0, 6).map((p) => (
                <code
                  key={p}
                  className="rounded-sm border border-line bg-canvas-deep/60 px-1.5 py-0.5 font-mono text-xs text-ink"
                >
                  {p}
                </code>
              ))}
            </div>
          ) : (
            <Muted>Using the global default</Muted>
          )}
        </Tile>

        <Tile href={`${base}/roles`} index="02" name="Roles">
          <Row label={`${roles.autoroles.length} autoroles`} />
          <Toggle on={roles.sticky_enabled} label="Sticky roles" />
        </Tile>

        <Tile href={`${base}/tags`} index="03" name="Tags">
          <Row label={tagCount === null ? "Unavailable" : `${tagCount} custom tags`} />
        </Tile>

        <Tile href={`${base}/welcome`} index="04" name="Welcome">
          <Toggle on={welcome.enabled} label={welcome.enabled ? "Enabled" : "Disabled"} />
          <Muted>{welcome.channel_id ? `→ channel ${short(welcome.channel_id)}` : "No channel set"}</Muted>
        </Tile>

        <Tile href={`${base}/goodbye`} index="05" name="Goodbye">
          <Toggle on={goodbye.enabled} label={goodbye.enabled ? "Enabled" : "Disabled"} />
          <Muted>{goodbye.channel_id ? `→ channel ${short(goodbye.channel_id)}` : "No channel set"}</Muted>
        </Tile>

        <Tile href={`${base}/logging`} index="06" name="Logging">
          <Toggle on={logging.enabled} label={logging.enabled ? "Enabled" : "Disabled"} />
          <Muted>{logging.webhook_url ? "Webhook configured" : "No webhook set"}</Muted>
        </Tile>

        <Tile href={`${base}/sentinel`} index="07" name="Sentinel">
          <Toggle on={sentinel.enabled} label={sentinel.enabled ? "Enabled" : "Disabled"} live={sentinel.enabled} />
          <div className="flex flex-wrap gap-1.5">
            {sentinel.delete_flagged ? <Badge tone="danger">deletes flagged</Badge> : null}
            {sentinel.decancer.enabled ? <Badge tone="neutral">decancer</Badge> : null}
          </div>
        </Tile>

        <Tile href={`${base}/automod`} index="08" name="Automod">
          <Toggle
            on={automod.enabled}
            label={automod.enabled ? `Enabled · ${automod.punishment}` : "Disabled"}
            live={automod.enabled}
          />
          <div className="flex flex-wrap gap-1.5">
            {automod.anti_invite ? <Badge tone="neutral">invites</Badge> : null}
            {automod.anti_link ? <Badge tone="neutral">links</Badge> : null}
            {automod.raid_enabled ? <Badge tone="danger">anti-raid</Badge> : null}
          </div>
        </Tile>

        <Tile href={`${base}/moderation`} index="09" name="Moderation">
          <Toggle on={Boolean(moderation.mute_role_id)} label={moderation.mute_role_id ? "Mute role set" : "No mute role"} />
          <Muted>Cases &amp; active mutes</Muted>
        </Tile>

        <Tile href={`${base}/levels`} index="10" name="Levels">
          <Toggle on={levels.enabled} label={levels.enabled ? "Enabled" : "Disabled"} />
          <Muted>
            {levels.xp_min}–{levels.xp_max} xp every {levels.cooldown_secs}s
          </Muted>
        </Tile>

        <Tile href={`${base}/starboard`} index="11" name="Starboard">
          <Toggle on={starboard.enabled} label={starboard.enabled ? "Enabled" : "Disabled"} />
          <Muted>
            {starboard.emoji} × {starboard.threshold}
            {starboard.channel_id ? ` → channel ${short(starboard.channel_id)}` : " · no channel"}
          </Muted>
        </Tile>

        <Tile href={`${base}/giveaways`} index="12" name="Giveaways">
          <Row label="Entries and winners" />
          <Muted>Started with /giveaway</Muted>
        </Tile>

        <Tile href={`${base}/music`} index="13" name="Music">
          <Toggle
            on={music.connected}
            label={
              !music.available
                ? "Unavailable"
                : music.connected
                  ? music.paused
                    ? "Paused"
                    : "Playing"
                  : "Not in voice"
            }
            live={music.playing}
          />
          <Muted>
            {music.now_playing ? music.now_playing.title : "Nothing loaded"}
          </Muted>
        </Tile>
      </div>
    </div>
  );
}

function short(id: string) {
  return `…${id.slice(-4)}`;
}

function Tile({
  href,
  index,
  name,
  children,
}: {
  href: string;
  index: string;
  name: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      className="group panel card-hover flex flex-col gap-4 p-5"
    >
      <div className="flex items-center justify-between">
        <span className="font-mono text-xs tracking-widest text-ink-faint">{index}</span>
        <span className="text-ink-faint transition-transform group-hover:translate-x-0.5 group-hover:text-signal">
          →
        </span>
      </div>
      <h3 className="font-display text-base font-semibold text-ink-bright">{name}</h3>
      <div className="space-y-2">{children}</div>
    </Link>
  );
}

function Row({ label }: { label: string }) {
  return <p className="text-sm text-ink">{label}</p>;
}

function Muted({ children }: { children: ReactNode }) {
  return <p className="text-xs text-ink-faint">{children}</p>;
}

function Toggle({ on, label, live = false }: { on: boolean; label: string; live?: boolean }) {
  return (
    <p className="flex items-center gap-2 text-sm text-ink">
      <StatusDot state={on ? (live ? "signal" : "online") : "off"} pulse={on && live} />
      {label}
    </p>
  );
}
