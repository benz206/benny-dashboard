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
    /** Manageable guilds (MANAGE_GUILD) the user belongs to, resolved at sign-in. */
    guilds: DiscordGuild[];
    user: {
      /** The user's Discord id — forwarded to the bot API as `X-Actor-Id`. */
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
}
