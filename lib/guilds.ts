import type { DiscordGuild } from "@/types/next-auth";

/** Discord CDN URL for a guild icon, or null when the guild has none. */
export function guildIconUrl(guild: Pick<DiscordGuild, "id" | "icon">, size = 80): string | null {
  if (!guild.icon) return null;
  const ext = guild.icon.startsWith("a_") ? "gif" : "png";
  return `https://cdn.discordapp.com/icons/${guild.id}/${guild.icon}.${ext}?size=${size}`;
}

/** Up-to-two-letter monogram derived from a guild name, for icon fallbacks. */
export function guildMonogram(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[words.length - 1][0]).toUpperCase();
}

/**
 * Permissions the bot requests when invited (Manage Roles/Webhooks/Nicknames,
 * Kick/Ban, Moderate Members, message + reaction perms, voice for music).
 * Must equal the bot's own `invite` command. Computed with BigInt to keep the
 * bitfield honest.
 */
const BOT_INVITE_PERMISSIONS = [
  0x2n, // KICK_MEMBERS
  0x4n, // BAN_MEMBERS
  0x10n, // MANAGE_CHANNELS
  0x40n, // ADD_REACTIONS
  0x400n, // VIEW_CHANNEL
  0x800n, // SEND_MESSAGES
  0x2000n, // MANAGE_MESSAGES
  0x4000n, // EMBED_LINKS
  0x8000n, // ATTACH_FILES
  0x10000n, // READ_MESSAGE_HISTORY
  0x40000n, // USE_EXTERNAL_EMOJIS
  0x100000n, // CONNECT
  0x200000n, // SPEAK
  0x1000000n, // MOVE_MEMBERS
  0x8000000n, // MANAGE_NICKNAMES
  0x10000000n, // MANAGE_ROLES
  0x20000000n, // MANAGE_WEBHOOKS
  0x4000000000n, // SEND_MESSAGES_IN_THREADS
  0x10000000000n, // MODERATE_MEMBERS
].reduce((acc, bit) => acc | bit, 0n);

/** Build the bot invite URL; optionally pre-select a guild. */
export function botInviteUrl(clientId: string, guildId?: string): string {
  const params = new URLSearchParams({
    client_id: clientId,
    scope: "bot applications.commands",
    permissions: BOT_INVITE_PERMISSIONS.toString(),
  });
  if (guildId) {
    params.set("guild_id", guildId);
    params.set("disable_guild_select", "true");
  }
  return `https://discord.com/oauth2/authorize?${params.toString()}`;
}
