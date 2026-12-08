import type {
  AutomodConfig,
  LevelsConfig,
  StarboardConfig,
  Thresholds,
  WarnPolicy,
} from "@/lib/api-schema-types";

export function countChanged<T>(values: T, baseline: T, keys: readonly (keyof T)[]): number {
  return keys.filter((key) => values[key] !== baseline[key]).length;
}

export type AutomodRules = Omit<AutomodConfig, "enabled" | "log_channel_id">;

export const AUTOMOD_FILTER_KEYS: readonly (keyof AutomodRules)[] = [
  "anti_invite",
  "anti_link",
  "mention_limit",
  "spam_msgs",
  "spam_secs",
  "punishment",
  "timeout_secs",
];

export const AUTOMOD_RAID_KEYS: readonly (keyof AutomodRules)[] = [
  "raid_enabled",
  "raid_joins",
  "raid_secs",
  "min_account_age_days",
  "raid_action",
];

export const AUTOMOD_DEFAULTS: AutomodRules = {
  anti_invite: true,
  anti_link: false,
  mention_limit: 8,
  spam_msgs: 8,
  spam_secs: 5,
  punishment: "delete",
  timeout_secs: 600,
  raid_enabled: false,
  raid_joins: 10,
  raid_secs: 30,
  min_account_age_days: 0,
  raid_action: "alert",
};

export const RECOMMENDED_AUTOMOD_RULES: AutomodRules = { ...AUTOMOD_DEFAULTS, raid_enabled: true };

export type AutomodPreset = "off" | "recommended" | "strict";

export const AUTOMOD_PRESETS: { value: AutomodPreset; label: string; hint: string; rules: AutomodRules }[] = [
  {
    value: "off",
    label: "Filters off",
    hint: "No filters and no raid detection.",
    rules: { ...AUTOMOD_DEFAULTS, anti_invite: false, mention_limit: 0, spam_msgs: 0 },
  },
  {
    value: "recommended",
    label: "Recommended",
    hint: "Delete invites, mass mentions and spam. Raids are reported in the automod log channel.",
    rules: RECOMMENDED_AUTOMOD_RULES,
  },
  {
    value: "strict",
    label: "Strict",
    hint: "Block invites and links, time out spammers, kick raiders. Kicks accounts under 7 days old.",
    rules: {
      ...AUTOMOD_DEFAULTS,
      anti_invite: true,
      anti_link: true,
      mention_limit: 5,
      spam_msgs: 5,
      spam_secs: 5,
      punishment: "timeout",
      timeout_secs: 600,
      raid_enabled: true,
      raid_action: "kick",
      min_account_age_days: 7,
    },
  },
];

export function automodPresetOf(rules: AutomodRules) {
  const keys = [...AUTOMOD_FILTER_KEYS, ...AUTOMOD_RAID_KEYS];
  return AUTOMOD_PRESETS.find((preset) => countChanged(rules, preset.rules, keys) === 0) ?? null;
}

export const SENTINEL_DEFAULT_THRESHOLD = 0.85;

export function uniformThresholds(value: number): Thresholds {
  return {
    toxicity: value,
    severe_toxicity: value,
    obscene: value,
    threat: value,
    insult: value,
    identity_attack: value,
    sexual_explicit: value,
  };
}

export const LEVELS_DEFAULTS: Pick<LevelsConfig, "xp_min" | "xp_max" | "cooldown_secs"> = {
  xp_min: 15,
  xp_max: 25,
  cooldown_secs: 60,
};

export const STARBOARD_DEFAULTS: Pick<StarboardConfig, "self_star"> = {
  self_star: false,
};

export const WARN_ESCALATION_PRESET: WarnPolicy = {
  threshold: 3,
  action: "timeout",
  timeout_secs: 3600,
};
