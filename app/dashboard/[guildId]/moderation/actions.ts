"use server";

import { api } from "@/lib/api";
import { runGuildMutation } from "@/lib/actions";
import type { Case, ModerationConfig, WarnPolicy } from "@/lib/api-schema-types";

export async function saveModeration(guildId: string, body: ModerationConfig) {
  return runGuildMutation<ModerationConfig>(guildId, () => api.putModeration(guildId, body));
}

export async function saveWarnPolicy(guildId: string, body: WarnPolicy) {
  return runGuildMutation<WarnPolicy>(guildId, () => api.putWarnPolicy(guildId, body));
}

export async function editCaseReason(guildId: string, caseNumber: number, reason: string) {
  return runGuildMutation<Case>(guildId, () => api.patchCase(guildId, caseNumber, reason));
}

export async function deleteCase(guildId: string, caseNumber: number) {
  return runGuildMutation<void>(guildId, () => api.deleteCase(guildId, caseNumber));
}

export async function liftInfraction(guildId: string, caseNumber: number) {
  return runGuildMutation<void>(guildId, () => api.liftMute(guildId, caseNumber));
}
