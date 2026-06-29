import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { hasManageGuild } from "@/lib/permissions";
import type { DiscordGuild } from "@/types/next-auth";
import type { Session } from "next-auth";

/** Require an authenticated session, else bounce to the landing/sign-in page. */
export async function requireSession(): Promise<Session> {
  const session = await auth();
  if (!session?.user?.id) redirect("/");
  return session;
}

/**
 * Require that the signed-in user holds MANAGE_GUILD on `guildId`.
 *
 * This is the server-side authorization re-check: every per-guild page and
 * server action calls it before touching the bot API. Unauthorized users are
 * redirected back to the guild picker rather than shown the resource.
 */
export async function requireManageableGuild(
  guildId: string,
): Promise<{ session: Session; guild: DiscordGuild }> {
  const session = await requireSession();
  const guild = session.guilds.find((candidate) => candidate.id === guildId);
  if (!guild || !hasManageGuild(guild.permissions, guild.owner)) {
    redirect("/dashboard");
  }
  return { session, guild };
}
