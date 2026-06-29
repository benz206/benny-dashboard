"use server";

import { api } from "@/lib/api";
import { runGuildMutation } from "@/lib/actions";
import type { ModerationConfig } from "@/lib/api-schema-types";

export async function saveModeration(guildId: string, body: ModerationConfig) {
  return runGuildMutation<ModerationConfig>(guildId, () => api.putModeration(guildId, body));
}
