"use server";

import { api } from "@/lib/api";
import { runGuildMutation } from "@/lib/actions";
import type { LevelsConfig, MemberXp, RewardsBody } from "@/lib/api-schema-types";

export async function saveLevels(guildId: string, body: LevelsConfig) {
  return runGuildMutation<LevelsConfig>(guildId, () => api.putLevels(guildId, body));
}

export async function saveRewards(guildId: string, body: RewardsBody) {
  return runGuildMutation<RewardsBody>(guildId, () => api.putRewards(guildId, body));
}

export async function setMemberXp(guildId: string, userId: string, xp: number) {
  return runGuildMutation<MemberXp>(guildId, () => api.setMemberXp(guildId, userId, xp));
}

export async function resetMemberXp(guildId: string, userId: string) {
  return runGuildMutation<void>(guildId, () => api.resetMemberXp(guildId, userId));
}

export async function resetAllXp(guildId: string) {
  return runGuildMutation<void>(guildId, () => api.resetAllXp(guildId));
}
