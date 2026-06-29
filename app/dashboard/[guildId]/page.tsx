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

  const { prefixes, welcome, goodbye, logging, sentinel, roles, moderation } = overview;
  const enabledCount = [welcome.enabled, goodbye.enabled, logging.enabled, sentinel.enabled].filter(
    Boolean,
  ).length;

  const base = `/dashboard/${guildId}`;

  return (
    <div className="space-y-10">
      <SectionHeading
        eyebrow="Overview"
        title="Server overview"
        description="A live snapshot of every benny module for this server. Open any panel to make changes."
      />

      {/* snapshot strip */}
      <div className="panel grid grid-cols-2 gap-6 p-6 sm:grid-cols-4">
        <Stat label="Active modules" value={`${enabledCount}/4`} sub="welcome · goodbye · logging · sentinel" />
        <Stat label="Prefixes" value={prefixes.prefixes.length} sub={`of 15 max`} />
        <Stat label="Autoroles" value={roles.autoroles.length} sub={`of 25 max`} />
        <Stat label="Tags" value={tagCount ?? "—"} sub="custom responders" />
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
          <Toggle on={welcome.enabled} label={welcome.enabled ? "Greeting members" : "Disabled"} />
          <Muted>{welcome.channel_id ? `→ channel ${short(welcome.channel_id)}` : "No channel set"}</Muted>
        </Tile>

        <Tile href={`${base}/goodbye`} index="05" name="Goodbye">
          <Toggle on={goodbye.enabled} label={goodbye.enabled ? "Sending farewells" : "Disabled"} />
          <Muted>{goodbye.channel_id ? `→ channel ${short(goodbye.channel_id)}` : "No channel set"}</Muted>
        </Tile>

        <Tile href={`${base}/logging`} index="06" name="Logging">
          <Toggle on={logging.enabled} label={logging.enabled ? "Streaming events" : "Disabled"} />
          <Muted>{logging.webhook_url ? "Webhook configured" : "No webhook set"}</Muted>
        </Tile>

        <Tile href={`${base}/sentinel`} index="07" name="Sentinel">
          <Toggle on={sentinel.enabled} label={sentinel.enabled ? "Armed" : "Disabled"} live={sentinel.enabled} />
          <div className="flex flex-wrap gap-1.5">
            {sentinel.delete_flagged ? <Badge tone="danger">deletes flagged</Badge> : null}
            {sentinel.decancer.enabled ? <Badge tone="neutral">decancer</Badge> : null}
          </div>
        </Tile>

        <Tile href={`${base}/moderation`} index="08" name="Moderation">
          <Toggle on={Boolean(moderation.mute_role_id)} label={moderation.mute_role_id ? "Mute role set" : "No mute role"} />
          <Muted>Cases &amp; active mutes</Muted>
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
      className="group panel flex flex-col gap-4 p-5 transition-colors hover:border-line-strong hover:bg-surface-2"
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
