"use server";

import { api } from "@/lib/api";
import { runGuildMutation } from "@/lib/actions";
import type { RolesConfig } from "@/lib/api-schema-types";

export async function saveRoles(guildId: string, body: RolesConfig) {
  return runGuildMutation<RolesConfig>(guildId, () => api.putRoles(guildId, body));
}
