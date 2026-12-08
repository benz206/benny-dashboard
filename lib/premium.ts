import { formatDate } from "@/lib/format";
import type { GuildPremium } from "@/lib/api-schema-types";

type PowerStatus = { tone: "online" | "idle" | "neutral"; label: string; detail: string };

export function powerStatus(premium: GuildPremium): PowerStatus {
  if (premium.in_grace && premium.grace_ends_at !== null) {
    return {
      tone: "idle",
      label: "Grace period",
      detail: `Its time ran out. Powered limits stay until ${formatDate(premium.grace_ends_at)}.`,
    };
  }
  if (premium.active && premium.premium_until !== null) {
    return {
      tone: "online",
      label: "Powered",
      detail: `Powered until ${formatDate(premium.premium_until)}, then a 1-day grace period.`,
    };
  }
  if (premium.grace_ends_at !== null) {
    return { tone: "neutral", label: "Not powered", detail: `Premium ended ${formatDate(premium.grace_ends_at)}.` };
  }
  return { tone: "neutral", label: "Not powered", detail: "This server hasn't been powered yet." };
}
