"use server";

import { api } from "@/lib/api";
import { runGuildMutation } from "@/lib/actions";
import type { TagResponse } from "@/lib/api-schema-types";

export async function createTag(guildId: string, name: string, content: string) {
  return runGuildMutation<TagResponse>(guildId, () => api.createTag(guildId, { name, content }));
}

export async function updateTag(guildId: string, name: string, content: string) {
  return runGuildMutation<TagResponse>(guildId, () => api.patchTag(guildId, name, { content }));
}

export async function removeTag(guildId: string, name: string) {
  return runGuildMutation<{ name: string }>(guildId, async () => {
    await api.deleteTag(guildId, name);
    return { name };
  });
}
