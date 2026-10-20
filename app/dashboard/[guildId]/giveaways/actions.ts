"use server";

import { api } from "@/lib/api";
import { runGuildMutation } from "@/lib/actions";

export async function endGiveaway(guildId: string, id: number) {
  return runGuildMutation<void>(guildId, () => api.endGiveaway(guildId, id));
}
