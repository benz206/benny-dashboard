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
export type PrefixesBody = Schemas["PrefixesBody"];
export type MessageConfig = Schemas["MessageConfig"];
export type LoggingConfig = Schemas["LoggingConfig"];
export type SentinelConfig = Schemas["SentinelConfig"];
export type Thresholds = Schemas["Thresholds"];
export type DecancerConfig = Schemas["DecancerConfig"];
export type RolesConfig = Schemas["RolesConfig"];
export type ModerationConfig = Schemas["ModerationConfig"];
export type TagResponse = Schemas["TagResponse"];
export type TagList = Schemas["TagList"];
export type CreateTag = Schemas["CreateTag"];
export type PatchTag = Schemas["PatchTag"];
export type Case = Schemas["Case"];
export type CasesResponse = Schemas["CasesResponse"];
export type Mute = Schemas["Mute"];
export type MutesResponse = Schemas["MutesResponse"];
