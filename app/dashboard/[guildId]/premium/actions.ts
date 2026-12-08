"use server";

import { api } from "@/lib/api";
import { runGuildMutation } from "@/lib/actions";
import type { GuildPremium } from "@/lib/api-schema-types";

export async function boostGuild(guildId: string) {
  return runGuildMutation<GuildPremium>(guildId, () => api.boostGuild(guildId));
}
