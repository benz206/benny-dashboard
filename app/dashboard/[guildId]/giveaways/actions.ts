"use server";

import { api } from "@/lib/api";
import { runGuildMutation } from "@/lib/actions";
import type { Giveaway, NewGiveaway, RerollResponse } from "@/lib/api-schema-types";

export async function endGiveaway(guildId: string, id: number) {
  return runGuildMutation<void>(guildId, () => api.endGiveaway(guildId, id));
}

export async function startGiveaway(guildId: string, body: NewGiveaway) {
  return runGuildMutation<Giveaway>(guildId, () => api.startGiveaway(guildId, body));
}

export async function rerollGiveaway(guildId: string, id: number) {
  return runGuildMutation<RerollResponse>(guildId, () => api.rerollGiveaway(guildId, id));
}
