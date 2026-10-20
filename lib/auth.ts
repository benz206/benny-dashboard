import NextAuth from "next-auth";
import Discord from "next-auth/providers/discord";
import { hasManageGuild } from "@/lib/permissions";
import type { BennyToken, DiscordGuild } from "@/types/next-auth";

/**
 * Auth.js (NextAuth v5) configuration.
 *
 * Provider: Discord, scopes `identify guilds`.
 *  - `identify` yields the user's id, which the BFF forwards as `X-Actor-Id`.
 *  - `guilds` lets us read the user's guild list once, at sign-in, and persist
 *    only the guilds where they hold MANAGE_GUILD. Keeping the filtered set in
 *    the JWT means per-request permission checks never re-hit Discord.
 *
 * Sessions are JWT-based (no database). The access token is used only inside the
 * jwt callback at sign-in and is intentionally not persisted afterwards.
 */
async function fetchManageableGuilds(accessToken: string): Promise<DiscordGuild[]> {
  const res = await fetch("https://discord.com/api/users/@me/guilds", {
    headers: { Authorization: `Bearer ${accessToken}` },
    // Discord rate-limits this; the result is cached in the JWT, so one call.
    cache: "no-store",
  });
  if (!res.ok) return [];
  const raw = (await res.json()) as Array<{
    id: string;
    name: string;
    icon: string | null;
    owner?: boolean;
    permissions: string;
  }>;
  return raw
    .filter((g) => hasManageGuild(g.permissions, g.owner))
    .map((g) => ({
      id: g.id,
      name: g.name,
      icon: g.icon ?? null,
      owner: Boolean(g.owner),
      permissions: g.permissions,
    }));
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  providers: [
    Discord({
      issuer: "https://discord.com",
      authorization: { params: { scope: "identify guilds" } },
    }),
  ],
  pages: {
    signIn: "/",
  },
  callbacks: {
    async jwt({ token, account, profile }) {
      // Runs with `account`/`profile` only on initial sign-in.
      if (account?.access_token) {
        const t = token as BennyToken;
        if (profile?.id) t.discordId = String(profile.id);
        t.guilds = await fetchManageableGuilds(account.access_token);
      }
      return token;
    },
    async session({ session, token }) {
      const t = token as BennyToken;
      if (t.discordId) session.user.id = t.discordId;
      session.guilds = t.guilds ?? [];
      return session;
    },
    authorized({ auth: session, request }) {
      // Middleware gate: only authenticated users may reach /dashboard/**.
      if (request.nextUrl.pathname.startsWith("/dashboard")) {
        return Boolean(session?.user?.id);
      }
      return true;
    },
  },
});
