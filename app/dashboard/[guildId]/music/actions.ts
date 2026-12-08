"use server";

import { api } from "@/lib/api";
import { actionErrorMessage, runGuildMutation } from "@/lib/actions";
import { requireManageableGuild } from "@/lib/guards";
import type { ActionResult } from "@/lib/action-result";
import type { MusicState } from "@/lib/api-schema-types";

/**
 * Poll target for the live console. Unlike the transport controls this is a
 * read, so it re-checks authorization but skips `revalidatePath` — refreshing
 * the whole route subtree several times a minute would be wasteful.
 */
export async function fetchMusic(guildId: string): Promise<ActionResult<MusicState>> {
  await requireManageableGuild(guildId);
  try {
    return { ok: true, data: await api.music(guildId) };
  } catch (error) {
    return { ok: false, error: actionErrorMessage(error, "Could not reach benny.") };
  }
}

export async function setPaused(guildId: string, paused: boolean) {
  return runGuildMutation<MusicState>(guildId, () => api.musicPause(guildId, paused));
}

export async function skipTrack(guildId: string) {
  return runGuildMutation<MusicState>(guildId, () => api.musicSkip(guildId));
}

export async function stopPlayback(guildId: string) {
  return runGuildMutation<MusicState>(guildId, () => api.musicStop(guildId));
}

export async function setVolume(guildId: string, volume: number) {
  return runGuildMutation<MusicState>(guildId, () => api.musicVolume(guildId, volume));
}

export async function queueTrack(guildId: string, query: string) {
  return runGuildMutation<MusicState>(guildId, () => api.musicQueue(guildId, query));
}

/** Remove the track at `position`, only if it is still `expected` (its `encoded`). */
export async function removeQueued(guildId: string, position: number, expected: string) {
  return runGuildMutation<MusicState>(guildId, () => api.musicRemove(guildId, position, expected));
}
