import type { DefaultSession } from "next-auth";

/** A Discord guild as returned by `GET /users/@me/guilds`, trimmed to what the
 *  dashboard needs. `permissions` is the user's permission bitfield as a
 *  decimal string (it can exceed 2^31, so never parse it as a JS number). */
export interface DiscordGuild {
  id: string;
  name: string;
  icon: string | null;
  owner: boolean;
  permissions: string;
}

declare module "next-auth" {
  interface Session {
    /** Manageable guilds (MANAGE_GUILD) the user belongs to, refreshed every few minutes. */
    guilds: DiscordGuild[];
    user: {
      /** The user's Discord id, forwarded to the bot API as `X-Actor-Id`. */
      id: string;
    } & DefaultSession["user"];
  }
}

/**
 * The extra fields we persist on the JWT. `next-auth/jwt` re-exports its `JWT`
 * interface with `export *`, which does not forward declaration merging, so we
 * model the additions here and read them explicitly in the auth callbacks
 * rather than relying on (non-working) module augmentation.
 */
export interface BennyToken {
  discordId?: string;
  guilds?: DiscordGuild[];
  /** Discord OAuth tokens, used to refresh `guilds`. */
  discordTokens?: DiscordTokens;
  /** When `guilds` was last read from Discord (ms since epoch). */
  guildsFetchedAt?: number;
  /** After a transient Discord failure, don't retry the refresh before this (ms since epoch). */
  guildsRetryAt?: number;
}

/** Discord OAuth credentials. `expiresAt` is when the access token expires (ms since epoch). */
export interface DiscordTokens {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
}
