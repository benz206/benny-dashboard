import type { Metadata } from "next";
import { api } from "@/lib/api";
import { loadResource } from "@/lib/load";
import { getAdvancedMode } from "@/lib/preferences";
import { SectionHeading } from "@/components/ui/panel";
import { Table, TBody, THead, Th } from "@/components/ui/table";
import { Callout } from "@/components/ui/callout";
import { EmptyState } from "@/components/ui/empty";
import { ResourceError } from "@/components/dashboard/resource-error";
import { LevelsForm } from "./levels-form";
import { LeaderboardRow, ResetAllButton } from "./leaderboard";

export const metadata: Metadata = { title: "Levels" };

export default async function LevelsPage({ params }: { params: Promise<{ guildId: string }> }) {
  const { guildId } = await params;
  const config = await loadResource(() => api.getLevels(guildId));

  if (!config.ok) {
    return <ResourceError eyebrow="Engagement" title="Levels" message={config.error} />;
  }

  const [rewards, premium, leaderboard, advanced] = await Promise.all([
    api.getRewards(guildId).catch(() => null),
    api.guildPremium(guildId).catch((error: unknown) => {
      console.error("Could not load the server's premium limits for the levels page.", error);
      return null;
    }),
    api.leaderboard(guildId).catch(() => null),
    getAdvancedMode(),
  ]);

  let formError = "Could not load role rewards, so the leveling form is unavailable. Try again in a moment.";
  if (rewards && !premium) {
    formError = "Could not load this server's limits, so the leveling form is unavailable. Try again in a moment.";
  }

  return (
    <div className="max-w-2xl space-y-10">
      <SectionHeading
        eyebrow="Engagement"
        title="Levels"
        description={`XP for chatting, levels on a cubic curve, and roles granted at milestones.${advanced ? " Click a member's XP to change it." : ""}`}
      />

      {rewards && premium ? (
        <LevelsForm
          guildId={guildId}
          initial={config.data}
          initialRewards={rewards.rewards}
          rewardLimit={premium.limits.level_rewards}
          rewardMax={premium.premium_limits.level_rewards}
        />
      ) : (
        <Callout tone="danger">{formError}</Callout>
      )}

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-ink-bright">Leaderboard</h2>
          {leaderboard && leaderboard.entries.length > 0 ? <ResetAllButton guildId={guildId} /> : null}
        </div>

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
                <Th className="w-0" />
              </tr>
            </THead>
            <TBody>
              {leaderboard.entries.map((entry) => (
                <LeaderboardRow key={entry.user_id} guildId={guildId} entry={entry} />
              ))}
            </TBody>
          </Table>
        )}
      </section>
    </div>
  );
}
