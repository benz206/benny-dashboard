"use server";

import { api } from "@/lib/api";
import { runGuildMutation } from "@/lib/actions";
import type { LevelsConfig, RewardsBody } from "@/lib/api-schema-types";

export async function saveLevels(guildId: string, body: LevelsConfig) {
  return runGuildMutation<LevelsConfig>(guildId, () => api.putLevels(guildId, body));
}

export async function saveRewards(guildId: string, body: RewardsBody) {
  return runGuildMutation<RewardsBody>(guildId, () => api.putRewards(guildId, body));
}
