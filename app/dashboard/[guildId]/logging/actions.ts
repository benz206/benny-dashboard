"use server";

import { api } from "@/lib/api";
import { runGuildMutation } from "@/lib/actions";
import type { LoggingConfig } from "@/lib/api-schema-types";

export async function saveLogging(guildId: string, body: LoggingConfig) {
  return runGuildMutation<LoggingConfig>(guildId, () => api.putLogging(guildId, body));
}
