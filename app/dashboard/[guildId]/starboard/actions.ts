"use server";

import { api } from "@/lib/api";
import { runGuildMutation } from "@/lib/actions";
import type { StarboardConfig } from "@/lib/api-schema-types";

export async function saveStarboard(guildId: string, body: StarboardConfig) {
  return runGuildMutation<StarboardConfig>(guildId, () => api.putStarboard(guildId, body));
}
