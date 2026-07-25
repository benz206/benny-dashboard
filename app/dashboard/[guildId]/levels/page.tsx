import type { Metadata } from "next";
import { api } from "@/lib/api";
import { loadResource } from "@/lib/load";
import { SectionHeading, Panel } from "@/components/ui/panel";
import { Callout } from "@/components/ui/callout";
import { CopyChip } from "@/components/ui/copy-chip";
import { EmptyState } from "@/components/ui/empty";
import { ResourceError } from "@/components/dashboard/resource-error";
import { LevelsForm } from "./levels-form";
import type { LeaderboardEntry } from "@/lib/api-schema-types";

export const metadata: Metadata = { title: "Levels" };

export default async function LevelsPage({ params }: { params: Promise<{ guildId: string }> }) {
  const { guildId } = await params;
  const config = await loadResource(() => api.getLevels(guildId));

  if (!config.ok) {
    return <ResourceError eyebrow="Engagement" title="Levels" message={config.error} />;
  }

  const [rewards, leaderboard] = await Promise.all([
    api.getRewards(guildId).catch(() => null),
    api.leaderboard(guildId).catch(() => null),
  ]);

  return (
    <div className="max-w-2xl space-y-10">
      <SectionHeading
        eyebrow="Engagement"
        title="Levels"
        description="XP for chatting, levels on a cubic curve, and roles granted at milestones. The leaderboard is read-only."
      />

      {rewards ? (
        <LevelsForm guildId={guildId} initial={config.data} initialRewards={rewards.rewards} />
      ) : (
        <Callout tone="danger">
          Could not load role rewards, so the leveling form is unavailable. Try again in a moment.
        </Callout>
      )}

      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <h3 className="eyebrow text-ink-muted">Leaderboard</h3>
          <hr className="rule-fade flex-1" />
        </div>

        {!leaderboard ? (
          <Callout tone="danger">Could not load the leaderboard.</Callout>
        ) : leaderboard.entries.length === 0 ? (
          <EmptyState
            title="No XP yet"
            description="Nobody has earned XP in this server. Enable leveling and the ranking fills in as people chat."
          />
        ) : (
          <Panel className="divide-y divide-line p-2">
            {leaderboard.entries.map((entry) => (
              <LeaderboardRow key={entry.user_id} entry={entry} />
            ))}
          </Panel>
        )}
      </section>
    </div>
  );
}

function LeaderboardRow({ entry }: { entry: LeaderboardEntry }) {
  const pct = entry.xp_for_next > 0 ? (entry.xp_into_level / entry.xp_for_next) * 100 : 0;
  return (
    <div className="flex items-center gap-4 px-3 py-2.5">
      <span className="w-7 shrink-0 text-right font-mono text-sm tabular-nums text-ink-faint">
        {entry.rank}
      </span>

      <div className="min-w-0 flex-1 space-y-1.5">
        <CopyChip value={entry.user_id} />
        <div className="h-1 w-full overflow-hidden rounded-full bg-surface-2">
          <div className="h-full rounded-full bg-signal" style={{ width: `${pct}%` }} />
        </div>
      </div>

      <div className="shrink-0 text-right">
        <p className="font-mono text-sm tabular-nums text-ink-bright">lvl {entry.level}</p>
        <p className="font-mono text-[0.625rem] tabular-nums text-ink-faint">
          {entry.xp.toLocaleString()} xp
        </p>
      </div>
    </div>
  );
}
