"use server";

import { api } from "@/lib/api";
import { runGuildMutation } from "@/lib/actions";
import type { MessageConfig } from "@/lib/api-schema-types";

export async function saveGoodbye(guildId: string, body: MessageConfig) {
  return runGuildMutation<MessageConfig>(guildId, () => api.putGoodbye(guildId, body));
}
