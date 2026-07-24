/**
 * Discord permission helpers.
 *
 * The dashboard only cares about MANAGE_GUILD (shown as "Manage Server" in
 * Discord), the gate for editing a guild's bot configuration. The bit is
 * `0x20`.
 *
 * Permission bitfields arrive from Discord as decimal strings because they can
 * exceed 2^53; always operate on them with BigInt, never `parseInt`.
 */
export const MANAGE_GUILD = 0x20n;

/** True if a guild's permission bitfield grants MANAGE_GUILD (owners always do). */
export function hasManageGuild(permissions: string, owner = false): boolean {
  if (owner) return true;
  try {
    return (BigInt(permissions) & MANAGE_GUILD) === MANAGE_GUILD;
  } catch {
    return false;
  }
}
