import "server-only";

import { revalidatePath } from "next/cache";
import { BennyApiError } from "@/lib/api";
import { requireManageableGuild } from "@/lib/guards";
import type { ActionResult } from "@/lib/action-result";

export type { ActionResult };

/**
 * Wrap a per-guild mutation: re-check MANAGE_GUILD (server-side authorization),
 * run the bot API call, normalise errors into a serialisable result, and
 * revalidate the guild's route subtree.
 *
 * `requireManageableGuild` runs before the try/catch so its redirect (for
 * unauthorized actors) propagates rather than being swallowed.
 */
export async function runGuildMutation<T>(
  guildId: string,
  fn: () => Promise<T>,
): Promise<ActionResult<T>> {
  await requireManageableGuild(guildId);
  try {
    const data = await fn();
    revalidatePath(`/dashboard/${guildId}`, "layout");
    return { ok: true, data };
  } catch (error) {
    const message =
      error instanceof BennyApiError ? error.message : "Something went wrong. Please try again.";
    return { ok: false, error: message };
  }
}
