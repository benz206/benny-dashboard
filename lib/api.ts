import "server-only";

import { auth } from "@/lib/auth";
import type { components, paths } from "@/lib/api-schema";

/**
 * Server-only Backend-for-Frontend client for the benny-rs control-plane API.
 *
 * The bearer token (`BENNY_API_TOKEN`) is a server secret and is injected here,
 * never exposed to the browser. The acting user's Discord id is read from the
 * Auth.js session and forwarded as `X-Actor-Id`. Browser code must reach this
 * module only indirectly, through server actions / route handlers.
 *
 * The `import "server-only"` above turns any accidental client import into a
 * build error.
 */

type Schemas = components["schemas"];

export type CaseQuery = NonNullable<paths["/api/v1/guilds/{gid}/cases"]["parameters"]["query"]>;

export type {
  Stats,
  GuildList,
  GuildOverview,
  Directory,
  DirectoryChannel,
  DirectoryRole,
  PrefixesBody,
  MessageConfig,
  LoggingConfig,
  SentinelConfig,
  Thresholds,
  DecancerConfig,
  RolesConfig,
  ModerationConfig,
  WarnPolicy,
  TagResponse,
  TagList,
  CreateTag,
  PatchTag,
  Case,
  CasesResponse,
  Mute,
  MutesResponse,
  LevelsConfig,
  Reward,
  RewardsBody,
  LeaderboardEntry,
  Leaderboard,
  MemberXp,
  StarboardConfig,
  StarboardPost,
  StarboardPosts,
  AutomodConfig,
  Giveaway,
  GiveawaysResponse,
  Track,
  MusicState,
  GuildPremium,
  Me,
  CommandInfo,
  CommandParameter,
} from "@/lib/api-schema-types";

export class BennyApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "BennyApiError";
  }
}

async function actorId(): Promise<string> {
  const session = await auth();
  const id = session?.user?.id;
  if (!id) throw new BennyApiError(401, "Not signed in.");
  return id;
}

interface RequestOptions {
  method?: "GET" | "PUT" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  query?: Record<string, string | number | undefined>;
  actor?: string;
  headers?: Record<string, string>;
}

async function request<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  const base = process.env.BENNY_API_BASE_URL;
  const token = process.env.BENNY_API_TOKEN;
  if (!base || !token) {
    throw new BennyApiError(
      500,
      "Dashboard API is not configured (set BENNY_API_BASE_URL and BENNY_API_TOKEN).",
    );
  }

  const url = new URL(`${base.replace(/\/$/, "")}${path}`);
  if (opts.query) {
    for (const [key, value] of Object.entries(opts.query)) {
      if (value !== undefined) url.searchParams.set(key, String(value));
    }
  }

  const headers: Record<string, string> = {
    Authorization: `Bearer ${token}`,
    "X-Actor-Id": opts.actor ?? (await actorId()),
    Accept: "application/json",
    ...opts.headers,
  };
  if (opts.body !== undefined) headers["Content-Type"] = "application/json";

  const res = await fetch(url, {
    method: opts.method ?? "GET",
    headers,
    body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
    cache: "no-store",
  });

  if (res.status === 204) return undefined as T;

  const text = await res.text();

  if (!res.ok) {
    throw new BennyApiError(res.status, errorMessage(text, res.statusText || "Request failed."));
  }

  const data: unknown = text ? JSON.parse(text) : undefined;
  return data as T;
}

/** The bot's `{ "error": "..." }` message, or `fallback` when the body isn't
 *  that JSON shape (e.g. an HTML 502 page from a tunnel or proxy). */
function errorMessage(body: string, fallback: string): string {
  let data: unknown;
  try {
    data = JSON.parse(body);
  } catch {
    return fallback;
  }
  return data && typeof data === "object" && "error" in data ? String(data.error) : fallback;
}

/** The bot's public command catalog. It lives outside `/api/v1` and needs no
 *  token or actor, so it skips `request` and is cached for an hour. */
export async function fetchCommandCatalog(): Promise<Schemas["CommandInfo"][]> {
  const base = process.env.BENNY_API_BASE_URL?.replace(/\/$/, "");
  if (!base?.endsWith("/api/v1")) {
    throw new BennyApiError(500, "BENNY_API_BASE_URL must be set and end with /api/v1.");
  }
  const res = await fetch(`${base.slice(0, -"/api/v1".length)}/commands`, {
    headers: { Accept: "application/json" },
    next: { revalidate: 3600 },
  });
  if (!res.ok) {
    throw new BennyApiError(res.status, errorMessage(await res.text(), res.statusText || "Request failed."));
  }
  const data: Schemas["CommandInfo"][] = await res.json();
  return data;
}

const g = (gid: string) => `/guilds/${encodeURIComponent(gid)}`;

export const api = {
  // meta + guilds
  stats: () => request<Schemas["Stats"]>("/stats"),
  guildIds: () => request<Schemas["GuildList"]>("/guilds"),
  overview: (gid: string) => request<Schemas["GuildOverview"]>(g(gid)),
  directory: (gid: string) => request<Schemas["Directory"]>(`${g(gid)}/directory`),

  // config: read and replace
  getPrefixes: (gid: string) => request<Schemas["PrefixesBody"]>(`${g(gid)}/prefixes`),
  putPrefixes: (gid: string, body: Schemas["PrefixesBody"]) =>
    request<Schemas["PrefixesBody"]>(`${g(gid)}/prefixes`, { method: "PUT", body }),

  getWelcome: (gid: string) => request<Schemas["MessageConfig"]>(`${g(gid)}/welcome`),
  putWelcome: (gid: string, body: Schemas["MessageConfig"]) =>
    request<Schemas["MessageConfig"]>(`${g(gid)}/welcome`, { method: "PUT", body }),

  getGoodbye: (gid: string) => request<Schemas["MessageConfig"]>(`${g(gid)}/goodbye`),
  putGoodbye: (gid: string, body: Schemas["MessageConfig"]) =>
    request<Schemas["MessageConfig"]>(`${g(gid)}/goodbye`, { method: "PUT", body }),

  getLogging: (gid: string) => request<Schemas["LoggingConfig"]>(`${g(gid)}/logging`),
  putLogging: (gid: string, body: Schemas["LoggingUpdate"]) =>
    request<Schemas["LoggingConfig"]>(`${g(gid)}/logging`, { method: "PUT", body }),
  setLoggingChannel: (gid: string, channelId: string) =>
    request<Schemas["LoggingConfig"]>(`${g(gid)}/logging/channel`, {
      method: "POST",
      body: { channel_id: channelId },
    }),

  getSentinel: (gid: string) => request<Schemas["SentinelConfig"]>(`${g(gid)}/sentinel`),
  putSentinel: (gid: string, body: Schemas["SentinelConfig"]) =>
    request<Schemas["SentinelConfig"]>(`${g(gid)}/sentinel`, { method: "PUT", body }),

  getRoles: (gid: string) => request<Schemas["RolesConfig"]>(`${g(gid)}/roles`),
  putRoles: (gid: string, body: Schemas["RolesConfig"]) =>
    request<Schemas["RolesConfig"]>(`${g(gid)}/roles`, { method: "PUT", body }),

  getModeration: (gid: string) => request<Schemas["ModerationConfig"]>(`${g(gid)}/moderation`),
  putModeration: (gid: string, body: Schemas["ModerationConfig"]) =>
    request<Schemas["ModerationConfig"]>(`${g(gid)}/moderation`, { method: "PUT", body }),
  getWarnPolicy: (gid: string) =>
    request<Schemas["WarnPolicy"]>(`${g(gid)}/moderation/warnings`),
  putWarnPolicy: (gid: string, body: Schemas["WarnPolicy"]) =>
    request<Schemas["WarnPolicy"]>(`${g(gid)}/moderation/warnings`, { method: "PUT", body }),

  // tags: full CRUD
  listTags: (gid: string) => request<Schemas["TagList"]>(`${g(gid)}/tags`),
  createTag: (gid: string, body: Schemas["CreateTag"]) =>
    request<Schemas["TagResponse"]>(`${g(gid)}/tags`, { method: "POST", body }),
  getTag: (gid: string, name: string) =>
    request<Schemas["TagResponse"]>(`${g(gid)}/tags/${encodeURIComponent(name)}`),
  patchTag: (gid: string, name: string, body: Schemas["PatchTag"]) =>
    request<Schemas["TagResponse"]>(`${g(gid)}/tags/${encodeURIComponent(name)}`, {
      method: "PATCH",
      body,
    }),
  deleteTag: (gid: string, name: string) =>
    request<void>(`${g(gid)}/tags/${encodeURIComponent(name)}`, { method: "DELETE" }),

  getLevels: (gid: string) => request<Schemas["LevelsConfig"]>(`${g(gid)}/levels`),
  putLevels: (gid: string, body: Schemas["LevelsConfig"]) =>
    request<Schemas["LevelsConfig"]>(`${g(gid)}/levels`, { method: "PUT", body }),

  getStarboard: (gid: string) => request<Schemas["StarboardConfig"]>(`${g(gid)}/starboard`),
  putStarboard: (gid: string, body: Schemas["StarboardConfig"]) =>
    request<Schemas["StarboardConfig"]>(`${g(gid)}/starboard`, { method: "PUT", body }),

  getAutomod: (gid: string) => request<Schemas["AutomodConfig"]>(`${g(gid)}/automod`),
  putAutomod: (gid: string, body: Schemas["AutomodConfig"]) =>
    request<Schemas["AutomodConfig"]>(`${g(gid)}/automod`, { method: "PUT", body }),

  // levels: rewards are replaced as a set; member XP can be set or reset
  getRewards: (gid: string) => request<Schemas["RewardsBody"]>(`${g(gid)}/levels/rewards`),
  putRewards: (gid: string, body: Schemas["RewardsBody"]) =>
    request<Schemas["RewardsBody"]>(`${g(gid)}/levels/rewards`, { method: "PUT", body }),
  leaderboard: (gid: string) => request<Schemas["Leaderboard"]>(`${g(gid)}/levels/leaderboard`),
  setMemberXp: (gid: string, uid: string, xp: number) =>
    request<Schemas["MemberXp"]>(`${g(gid)}/levels/users/${encodeURIComponent(uid)}`, {
      method: "PUT",
      body: { xp },
    }),
  resetMemberXp: (gid: string, uid: string) =>
    request<void>(`${g(gid)}/levels/users/${encodeURIComponent(uid)}`, { method: "DELETE" }),
  resetAllXp: (gid: string) => request<void>(`${g(gid)}/levels/users`, { method: "DELETE" }),

  starboardPosts: (gid: string, limit = 25, offset = 0) =>
    request<Schemas["StarboardPosts"]>(`${g(gid)}/starboard/posts`, { query: { limit, offset } }),

  // moderation: case log and timed infractions
  cases: (gid: string, query: CaseQuery) =>
    request<Schemas["CasesResponse"]>(`${g(gid)}/cases`, { query }),
  patchCase: (gid: string, n: number, reason: string) =>
    request<Schemas["Case"]>(`${g(gid)}/cases/${n}`, { method: "PATCH", body: { reason } }),
  deleteCase: (gid: string, n: number) =>
    request<void>(`${g(gid)}/cases/${n}`, { method: "DELETE" }),
  mutes: (gid: string) => request<Schemas["MutesResponse"]>(`${g(gid)}/mutes`),
  liftMute: (gid: string, n: number) =>
    request<void>(`${g(gid)}/mutes/${n}/lift`, { method: "POST" }),

  giveaways: (gid: string) => request<Schemas["GiveawaysResponse"]>(`${g(gid)}/giveaways`),
  endGiveaway: (gid: string, id: number) =>
    request<void>(`${g(gid)}/giveaways/${id}/end`, { method: "POST" }),
  startGiveaway: (gid: string, body: Schemas["NewGiveaway"]) =>
    request<Schemas["Giveaway"]>(`${g(gid)}/giveaways`, { method: "POST", body }),
  rerollGiveaway: (gid: string, id: number) =>
    request<Schemas["RerollResponse"]>(`${g(gid)}/giveaways/${id}/reroll`, { method: "POST" }),

  // music: live Lavalink state plus transport controls
  music: (gid: string) => request<Schemas["MusicState"]>(`${g(gid)}/music`),
  musicPause: (gid: string, paused: boolean) =>
    request<Schemas["MusicState"]>(`${g(gid)}/music/pause`, {
      method: "POST",
      body: { paused },
    }),
  musicSkip: (gid: string) =>
    request<Schemas["MusicState"]>(`${g(gid)}/music/skip`, { method: "POST" }),
  musicStop: (gid: string) =>
    request<Schemas["MusicState"]>(`${g(gid)}/music/stop`, { method: "POST" }),
  musicVolume: (gid: string, volume: number) =>
    request<Schemas["MusicState"]>(`${g(gid)}/music/volume`, {
      method: "PUT",
      body: { volume },
    }),
  musicQueue: (gid: string, query: string) =>
    request<Schemas["MusicState"]>(`${g(gid)}/music/queue`, { method: "POST", body: { query } }),
  musicRemove: (gid: string, position: number, expected: string) =>
    request<Schemas["MusicState"]>(`${g(gid)}/music/queue/${position}`, {
      method: "DELETE",
      query: { expected },
    }),

  me: () => request<Schemas["Me"]>("/me"),
  guildPremium: (gid: string) => request<Schemas["GuildPremium"]>(`${g(gid)}/premium`),
  boostGuild: (gid: string) =>
    request<Schemas["GuildPremium"]>(`${g(gid)}/premium/boost`, { method: "POST" }),
  syncBilling: (uid: string, body: Schemas["BillingUpdate"]) => {
    const billingToken = process.env.BENNY_BILLING_TOKEN;
    if (!billingToken) {
      throw new BennyApiError(500, "Billing sync is not configured (set BENNY_BILLING_TOKEN).");
    }
    return request<Schemas["Me"]>(`/billing/users/${encodeURIComponent(uid)}`, {
      method: "PUT",
      body,
      actor: uid,
      headers: { "X-Billing-Token": billingToken },
    });
  },
};
