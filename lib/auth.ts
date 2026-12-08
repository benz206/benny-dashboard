import NextAuth from "next-auth";
import Discord from "next-auth/providers/discord";
import { hasManageGuild } from "@/lib/permissions";
import type { BennyToken, DiscordGuild, DiscordTokens } from "@/types/next-auth";

/**
 * Auth.js (NextAuth v5) configuration.
 *
 * Provider: Discord, scopes `identify guilds`.
 *  - `identify` yields the user's id, which the BFF forwards as `X-Actor-Id`.
 *  - `guilds` lets us read the user's guild list and persist only the guilds
 *    where they hold MANAGE_GUILD. The filtered set lives in the JWT and is
 *    re-fetched once it is older than `GUILDS_MAX_AGE_MS`, so a demotion shows
 *    up within minutes instead of lasting the whole session.
 *
 * Sessions are JWT-based (no database). The Discord access and refresh tokens
 * are persisted in the (encrypted) JWT so the jwt callback can refresh the guild
 * list, rotating the access token when it expires; they never reach the session
 * object.
 *
 * The refresh only runs when Auth.js was handed a request (middleware and the
 * `/api/auth` route handlers), because only those paths write the re-encoded
 * cookie back to the browser. `auth()` in server components and actions reads
 * the cookie as-is; middleware covers every page, so it has already refreshed
 * by the next request.
 */
const GUILDS_MAX_AGE_MS = 5 * 60 * 1000;
const DEFAULT_RETRY_MS = 30 * 1000;
const TOKEN_EXPIRY_SKEW_MS = 60 * 1000;
const SHARED_REFRESH_MS = 30 * 1000;

/** `revoked`: Discord rejected the credentials (401 or `invalid_grant`).
 *  `unavailable`: a transient failure (network, 429, 5xx) worth retrying later. */
type Failure =
  | { kind: "revoked" }
  | { kind: "unavailable"; retryAfterMs: number; reason: string };

/** Outcome of a guild refresh. `unavailable` still carries the newest tokens,
 *  since Discord rotates the refresh token and the old one is then dead. */
type RefreshResult =
  | { kind: "ok"; guilds: DiscordGuild[]; tokens: DiscordTokens }
  | { kind: "revoked" }
  | { kind: "unavailable"; retryAfterMs: number; reason: string; tokens: DiscordTokens };

function unavailable(res: Response): Failure {
  const seconds = Number(res.headers.get("retry-after"));
  return {
    kind: "unavailable",
    retryAfterMs: seconds > 0 ? seconds * 1000 : DEFAULT_RETRY_MS,
    reason: `HTTP ${res.status}`,
  };
}

async function discordFetch(url: string, init: RequestInit): Promise<Response | Failure> {
  try {
    return await fetch(url, { ...init, cache: "no-store" });
  } catch (error) {
    return { kind: "unavailable", retryAfterMs: DEFAULT_RETRY_MS, reason: String(error) };
  }
}

async function fetchManageableGuilds(
  accessToken: string,
): Promise<{ kind: "ok"; guilds: DiscordGuild[] } | Failure> {
  const res = await discordFetch("https://discord.com/api/users/@me/guilds", {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!(res instanceof Response)) return res;
  if (res.status === 401) return { kind: "revoked" };
  if (res.status === 429 || res.status >= 500) return unavailable(res);
  if (!res.ok) throw new Error(`Discord rejected the guild list request (HTTP ${res.status}).`);
  const raw = (await res.json()) as Array<{
    id: string;
    name: string;
    icon: string | null;
    owner?: boolean;
    permissions: string;
  }>;
  const guilds = raw
    .filter((g) => hasManageGuild(g.permissions, g.owner))
    .map((g) => ({
      id: g.id,
      name: g.name,
      icon: g.icon ?? null,
      owner: Boolean(g.owner),
      permissions: g.permissions,
    }));
  return { kind: "ok", guilds };
}

/** Exchange a refresh token at Discord's OAuth2 token endpoint. */
async function refreshAccessToken(
  refreshToken: string,
): Promise<{ kind: "ok"; tokens: DiscordTokens } | Failure> {
  const clientId = process.env.AUTH_DISCORD_ID;
  const clientSecret = process.env.AUTH_DISCORD_SECRET;
  if (!clientId || !clientSecret) {
    throw new Error("AUTH_DISCORD_ID and AUTH_DISCORD_SECRET must be set to refresh Discord tokens.");
  }
  const res = await discordFetch("https://discord.com/api/oauth2/token", {
    method: "POST",
    body: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: refreshToken,
      client_id: clientId,
      client_secret: clientSecret,
    }),
  });
  if (!(res instanceof Response)) return res;
  if (res.status === 429 || res.status >= 500) return unavailable(res);
  const body: unknown = await res.json();
  if (typeof body !== "object" || body === null) {
    throw new Error(`Discord returned an unexpected token response (HTTP ${res.status}).`);
  }
  if (res.status === 400 && "error" in body && body.error === "invalid_grant") {
    return { kind: "revoked" };
  }
  if (
    res.ok &&
    "access_token" in body &&
    typeof body.access_token === "string" &&
    "refresh_token" in body &&
    typeof body.refresh_token === "string" &&
    "expires_in" in body &&
    typeof body.expires_in === "number"
  ) {
    return {
      kind: "ok",
      tokens: {
        accessToken: body.access_token,
        refreshToken: body.refresh_token,
        expiresAt: Date.now() + body.expires_in * 1000,
      },
    };
  }
  throw new Error(`Discord rejected the token refresh (HTTP ${res.status}).`);
}

/** Rotate the access token if it is about to expire, then re-read the guilds. */
async function refreshGuilds(tokens: DiscordTokens): Promise<RefreshResult> {
  let current = tokens;
  if (Date.now() >= tokens.expiresAt - TOKEN_EXPIRY_SKEW_MS) {
    const refreshed = await refreshAccessToken(tokens.refreshToken);
    if (refreshed.kind === "revoked") return refreshed;
    if (refreshed.kind === "unavailable") return { ...refreshed, tokens };
    current = refreshed.tokens;
  }
  const result = await fetchManageableGuilds(current.accessToken);
  if (result.kind === "revoked") return result;
  return { ...result, tokens: current };
}

/** Refreshes started in the last `SHARED_REFRESH_MS`, keyed by refresh token.
 *  Concurrent requests carrying the same cookie share one result, so they don't
 *  spend Discord's rate limit twice, don't replay a refresh token Discord has
 *  already rotated, and don't write an older token over a sibling's fresh one.
 *  Per server instance only. */
const recentRefreshes = new Map<string, { startedAt: number; result: Promise<RefreshResult> }>();

function sharedRefresh(tokens: DiscordTokens): Promise<RefreshResult> {
  const now = Date.now();
  for (const [key, entry] of recentRefreshes) {
    if (now - entry.startedAt >= SHARED_REFRESH_MS) recentRefreshes.delete(key);
  }
  const recent = recentRefreshes.get(tokens.refreshToken);
  if (recent) return recent.result;
  const result = refreshGuilds(tokens);
  recentRefreshes.set(tokens.refreshToken, { startedAt: now, result });
  return result;
}

export const { handlers, auth, signIn, signOut } = NextAuth((request) => ({
  trustHost: true,
  providers: [
    Discord({
      issuer: "https://discord.com",
      authorization: { params: { scope: "identify guilds" } },
    }),
  ],
  pages: {
    signIn: "/",
    error: "/auth/error",
  },
  callbacks: {
    async jwt({ token, account, profile }) {
      const t = token as BennyToken;
      // Runs with `account`/`profile` only on initial sign-in.
      if (account) {
        if (profile?.id) t.discordId = String(profile.id);
        if (!account.access_token || !account.refresh_token || account.expires_at === undefined) {
          throw new Error("Discord did not return an access token, refresh token and expiry.");
        }
        const result = await fetchManageableGuilds(account.access_token);
        if (result.kind !== "ok") {
          throw new Error(`Could not read your Discord servers (${result.kind}).`);
        }
        t.discordTokens = {
          accessToken: account.access_token,
          refreshToken: account.refresh_token,
          expiresAt: account.expires_at * 1000,
        };
        t.guilds = result.guilds;
        t.guildsFetchedAt = Date.now();
        return token;
      }

      if (!t.discordTokens || t.guildsFetchedAt === undefined) return null;
      if (!request) return token;
      const now = Date.now();
      if (now - t.guildsFetchedAt < GUILDS_MAX_AGE_MS) return token;
      if (t.guildsRetryAt !== undefined && now < t.guildsRetryAt) return token;

      const result = await sharedRefresh(t.discordTokens);
      switch (result.kind) {
        case "ok":
          t.discordTokens = result.tokens;
          t.guilds = result.guilds;
          t.guildsFetchedAt = Date.now();
          t.guildsRetryAt = undefined;
          return token;
        case "revoked":
          return null;
        case "unavailable":
          console.warn(
            `Keeping the previous guild list; Discord is unavailable (${result.reason}). Retrying in ${result.retryAfterMs}ms.`,
          );
          t.discordTokens = result.tokens;
          t.guildsRetryAt = Date.now() + result.retryAfterMs;
          return token;
      }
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
}));
