import type { Metadata } from "next";
import { api } from "@/lib/api";
import { loadResource } from "@/lib/load";
import { formatDate, relativeTime } from "@/lib/format";
import { SectionHeading, Panel } from "@/components/ui/panel";
import { Badge } from "@/components/ui/badge";
import { CopyChip } from "@/components/ui/copy-chip";
import { EmptyState } from "@/components/ui/empty";
import { ResourceError } from "@/components/dashboard/resource-error";
import type { Giveaway } from "@/lib/api-schema-types";

export const metadata: Metadata = { title: "Giveaways" };

export default async function GiveawaysPage({
  params,
}: {
  params: Promise<{ guildId: string }>;
}) {
  const { guildId } = await params;
  const result = await loadResource(() => api.giveaways(guildId));

  if (!result.ok) {
    return <ResourceError eyebrow="Engagement" title="Giveaways" message={result.error} />;
  }

  const { giveaways } = result.data;
  const running = giveaways.filter((g) => !g.ended);
  const finished = giveaways.filter((g) => g.ended);

  return (
    <div className="space-y-10">
      <SectionHeading
        eyebrow="Engagement"
        title="Giveaways"
        description="Every giveaway in this server with its live entry count. Start and end them with /giveaway — this view is read-only."
      />

      {giveaways.length === 0 ? (
        <EmptyState
          title="No giveaways yet"
          description="Run /giveaway start in the server and it shows up here."
        />
      ) : (
        <>
          <Section title="Running" empty="Nothing running right now." items={running} />
          <Section title="Finished" empty="No finished giveaways." items={finished} />
        </>
      )}
    </div>
  );
}

function Section({
  title,
  empty,
  items,
}: {
  title: string;
  empty: string;
  items: Giveaway[];
}) {
  return (
    <section className="space-y-4">
      <div className="flex items-center gap-3">
        <h3 className="eyebrow text-ink-muted">{title}</h3>
        <hr className="rule-fade flex-1" />
      </div>
      {items.length === 0 ? (
        <p className="text-sm text-ink-faint">{empty}</p>
      ) : (
        <div className="space-y-2">
          {items.map((g) => (
            <GiveawayRow key={g.id} g={g} />
          ))}
        </div>
      )}
    </section>
  );
}

function GiveawayRow({ g }: { g: Giveaway }) {
  return (
    <Panel className="grid gap-3 p-4 md:grid-cols-[1fr_auto] md:items-center">
      <div className="min-w-0 space-y-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <p className="truncate font-display text-sm font-semibold text-ink-bright">{g.prize}</p>
          {g.ended ? <Badge tone="neutral">ended</Badge> : <Badge tone="online">running</Badge>}
          <Badge tone="signal">
            {g.winners} winner{g.winners === 1 ? "" : "s"}
          </Badge>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-[0.6875rem] text-ink-faint">
          <span className="font-mono">host</span>
          <CopyChip value={g.host_id} />
          <span className="font-mono">channel</span>
          <CopyChip value={g.channel_id} />
        </div>
      </div>

      <div className="text-left md:text-right">
        <p className="font-mono text-sm tabular-nums text-ink-bright">
          {g.entries} {g.entries === 1 ? "entry" : "entries"}
        </p>
        <p className="font-mono text-xs text-ink-muted" title={formatDate(g.ends_at)}>
          {g.ended ? "ended" : "ends"} {relativeTime(g.ends_at)}
        </p>
      </div>
    </Panel>
  );
}
