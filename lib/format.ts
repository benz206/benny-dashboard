const DISCORD_EPOCH = 1420070400000;

/** Absolute date from Unix seconds, e.g. "29 Jun 2026, 14:32". */
export function formatDate(unixSeconds: number): string {
  return new Date(unixSeconds * 1000).toLocaleString(undefined, {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** Compact relative time from Unix seconds, e.g. "3d ago" / "in 2h". */
export function relativeTime(unixSeconds: number, now = Date.now()): string {
  const deltaSec = unixSeconds - Math.floor(now / 1000);
  const abs = Math.abs(deltaSec);
  const units: [number, Intl.RelativeTimeFormatUnit][] = [
    [60, "second"],
    [3600, "minute"],
    [86400, "hour"],
    [2592000, "day"],
    [31536000, "month"],
    [Infinity, "year"],
  ];
  const fmt = new Intl.RelativeTimeFormat(undefined, { numeric: "auto", style: "narrow" });
  let divisor = 1;
  for (const [limit, unit] of units) {
    if (abs < limit) {
      return fmt.format(Math.round(deltaSec / divisor), unit);
    }
    divisor = limit;
  }
  return fmt.format(Math.round(deltaSec / 31536000), "year");
}

/** The creation timestamp encoded in a Discord snowflake. */
export function snowflakeToDate(id: string): Date | null {
  try {
    return new Date(Number(BigInt(id) >> 22n) + DISCORD_EPOCH);
  } catch {
    return null;
  }
}

export function plural(count: number, word: string): string {
  return `${count} ${word}${count === 1 ? "" : "s"}`;
}
