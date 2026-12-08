import type { components } from "@/lib/api-schema";

/**
 * Pure type re-exports of the generated API schemas.
 *
 * This module has no runtime side effects, so client components can import the
 * shapes (`import type { ... }`) without pulling in the server-only BFF client
 * in lib/api.ts.
 */
type Schemas = components["schemas"];

export type Stats = Schemas["Stats"];
export type GuildList = Schemas["GuildList"];
export type GuildOverview = Schemas["GuildOverview"];
export type Directory = Schemas["Directory"];
export type DirectoryChannel = Schemas["DirectoryChannel"];
export type DirectoryRole = Schemas["DirectoryRole"];
export type PrefixesBody = Schemas["PrefixesBody"];
export type MessageConfig = Schemas["MessageConfig"];
export type LoggingConfig = Schemas["LoggingConfig"];
export type LoggingUpdate = Schemas["LoggingUpdate"];
export type SentinelConfig = Schemas["SentinelConfig"];
export type Thresholds = Schemas["Thresholds"];
export type DecancerConfig = Schemas["DecancerConfig"];
export type RolesConfig = Schemas["RolesConfig"];
export type ModerationConfig = Schemas["ModerationConfig"];
export type WarnPolicy = Schemas["WarnPolicy"];
export type TagResponse = Schemas["TagResponse"];
export type TagList = Schemas["TagList"];
export type CreateTag = Schemas["CreateTag"];
export type PatchTag = Schemas["PatchTag"];
export type Case = Schemas["Case"];
export type CasesResponse = Schemas["CasesResponse"];
export type CaseAction = Schemas["CaseAction"];
export type Mute = Schemas["Mute"];
export type MutesResponse = Schemas["MutesResponse"];
export type LevelsConfig = Schemas["LevelsConfig"];
export type Reward = Schemas["Reward"];
export type RewardsBody = Schemas["RewardsBody"];
export type LeaderboardEntry = Schemas["LeaderboardEntry"];
export type Leaderboard = Schemas["Leaderboard"];
export type MemberXp = Schemas["MemberXp"];
export type StarboardConfig = Schemas["StarboardConfig"];
export type StarboardPost = Schemas["StarboardPost"];
export type StarboardPosts = Schemas["StarboardPosts"];
export type AutomodConfig = Schemas["AutomodConfig"];
export type Giveaway = Schemas["Giveaway"];
export type GiveawaysResponse = Schemas["GiveawaysResponse"];
export type NewGiveaway = Schemas["NewGiveaway"];
export type RerollResponse = Schemas["RerollResponse"];
export type Track = Schemas["Track"];
export type MusicState = Schemas["MusicState"];
export type LogEvent = Schemas["LogEvent"];
export type GuildPremium = Schemas["GuildPremium"];
export type Me = Schemas["Me"];
export type CommandInfo = Schemas["CommandInfo"];
export type CommandParameter = Schemas["CommandParameter"];
