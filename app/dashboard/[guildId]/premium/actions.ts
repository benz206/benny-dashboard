"use server";

import { api, BennyApiError } from "@/lib/api";
import { runGuildMutation } from "@/lib/actions";
import type { GuildPremium } from "@/lib/api-schema-types";

export async function boostGuild(guildId: string) {
  return runGuildMutation<GuildPremium>(guildId, async () => {
    try {
      return await api.boostGuild(guildId);
    } catch (error) {
      if (error instanceof BennyApiError && error.status === 409) {
        throw new BennyApiError(409, "No tokens left.");
      }
      throw error;
    }
  });
}
