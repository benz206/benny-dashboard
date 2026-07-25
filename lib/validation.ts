/**
 * Client-friendly mirrors of the bot API's limits. These exist for fast,
 * inline feedback only. The bot API remains the real enforcer.
 */

export const LIMITS = {
  prefixCount: 15,
  prefixLength: 25,
  tagNameLength: 32,
  tagContentLength: 2000,
  autoroles: 25,
  levelRewards: 50,
} as const;

export const RESERVED_TAG_NAMES = ["tag", "tagtest", "tt", "playground", "testtag"];

const TAG_NAME_RE = /^[a-z0-9_-]+$/;

/** Returns an error string, or null when the prefix is acceptable. */
export function validatePrefix(raw: string): string | null {
  const value = raw.trim();
  if (!value) return "Prefix cannot be empty.";
  if (value.length > LIMITS.prefixLength) return `At most ${LIMITS.prefixLength} characters.`;
  if (value.includes(":|:")) return "Cannot contain the sequence “:|:”.";
  return null;
}

export function validateTagName(raw: string): string | null {
  const value = raw.trim().toLowerCase();
  if (!value) return "Name is required.";
  if (value.length > LIMITS.tagNameLength) return `At most ${LIMITS.tagNameLength} characters.`;
  if (!TAG_NAME_RE.test(value)) return "Use only letters, numbers, “_” and “-”.";
  if (RESERVED_TAG_NAMES.includes(value)) return "That name is reserved.";
  return null;
}

export function validateTagContent(raw: string): string | null {
  if (!raw) return "Content is required.";
  if (raw.length > LIMITS.tagContentLength)
    return `At most ${LIMITS.tagContentLength} characters.`;
  return null;
}

/** Discord webhook URL shape required by the logging endpoint. */
export function isDiscordWebhook(url: string): boolean {
  return /^https:\/\/(?:\w+\.)?discord(?:app)?\.com\/api\/webhooks\//.test(url.trim());
}

/** Snowflake id sanity check (numeric, 17–20 digits). */
export function isSnowflake(value: string): boolean {
  return /^\d{17,20}$/.test(value.trim());
}

export function clampThreshold(value: number): number {
  if (Number.isNaN(value)) return 0;
  return Math.min(1, Math.max(0, value));
}
