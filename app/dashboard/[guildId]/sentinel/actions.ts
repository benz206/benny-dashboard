"use server";

import { api } from "@/lib/api";
import { runGuildMutation } from "@/lib/actions";
import type { SentinelConfig } from "@/lib/api-schema-types";

export async function saveSentinel(guildId: string, body: SentinelConfig) {
  return runGuildMutation<SentinelConfig>(guildId, () => api.putSentinel(guildId, body));
}
