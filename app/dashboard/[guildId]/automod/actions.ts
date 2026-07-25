"use server";

import { api } from "@/lib/api";
import { runGuildMutation } from "@/lib/actions";
import type { AutomodConfig } from "@/lib/api-schema-types";

export async function saveAutomod(guildId: string, body: AutomodConfig) {
  return runGuildMutation<AutomodConfig>(guildId, () => api.putAutomod(guildId, body));
}
