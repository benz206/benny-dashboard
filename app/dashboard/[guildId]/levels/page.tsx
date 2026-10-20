import type { Metadata } from "next";
import { api } from "@/lib/api";
import { loadResource } from "@/lib/load";
import { SectionHeading } from "@/components/ui/panel";
import { Table, TBody, THead, Td, Th, Tr } from "@/components/ui/table";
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

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-ink-bright">Leaderboard</h2>

        {!leaderboard ? (
          <Callout tone="danger">Could not load the leaderboard.</Callout>
        ) : leaderboard.entries.length === 0 ? (
          <EmptyState
            title="No XP yet"
            description="Nobody has earned XP in this server. Enable leveling and the ranking fills in as people chat."
          />
        ) : (
          <Table>
            <THead>
              <tr>
                <Th className="w-14 text-right">#</Th>
                <Th>Member</Th>
                <Th className="w-1/3">Progress</Th>
                <Th className="text-right">Level</Th>
                <Th className="text-right">XP</Th>
              </tr>
            </THead>
            <TBody>
              {leaderboard.entries.map((entry) => (
                <LeaderboardRow key={entry.user_id} entry={entry} />
              ))}
            </TBody>
          </Table>
        )}
      </section>
    </div>
  );
}

function LeaderboardRow({ entry }: { entry: LeaderboardEntry }) {
  const pct = entry.xp_for_next > 0 ? (entry.xp_into_level / entry.xp_for_next) * 100 : 0;
  return (
    <Tr>
      <Td className="text-right tabular-nums text-ink-faint">{entry.rank}</Td>
      <Td>
        <CopyChip value={entry.user_id} />
      </Td>
      <Td>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-2">
          <div className="h-full rounded-full bg-signal" style={{ width: `${pct}%` }} />
        </div>
      </Td>
      <Td className="text-right tabular-nums font-medium text-ink-bright">{entry.level}</Td>
      <Td className="text-right tabular-nums text-ink-muted">{entry.xp.toLocaleString()}</Td>
    </Tr>
  );
}
