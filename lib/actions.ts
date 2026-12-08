import "server-only";

import { revalidatePath } from "next/cache";
import { BennyApiError } from "@/lib/api";
import { requireManageableGuild } from "@/lib/guards";
import type { ActionResult } from "@/lib/action-result";

export type { ActionResult };

export const NO_LONGER_MANAGE_MESSAGE =
  "You can't manage this server right now. You may have lost the Manage Server permission.";

const NEEDS_POWER_MESSAGE = "This needs a powered server.";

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
    return {
      ok: false,
      error: actionErrorMessage(error, "Something went wrong. Please try again."),
      needsPower: error instanceof BennyApiError && error.status === 402,
    };
  }
}

/** User-facing message for a failed guild action. The bot answers a bare 403
 *  ("forbidden") when the actor lost Manage Server or the guild, and also when
 *  they are blacklisted; a 403 that names a reason (the bot lacks a permission
 *  in the target channel) passes through. */
export function actionErrorMessage(error: unknown, fallback: string): string {
  if (!(error instanceof BennyApiError)) return fallback;
  if (error.status === 403 && error.message === "forbidden") return NO_LONGER_MANAGE_MESSAGE;
  if (error.status === 402) return NEEDS_POWER_MESSAGE;
  return error.message;
}
