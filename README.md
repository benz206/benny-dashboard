# benny dashboard

The web dashboard for the [benny-rs](https://github.com/) Discord bot. Configure
prefixes, roles, tags, welcome/goodbye messages, logging, Sentinel, automod,
moderation, leveling, the starboard and giveaways per server — and watch what
the bot is playing, live.

Built with **Next.js 16** (App Router / React Server Components), **TypeScript**,
**Tailwind CSS v4**, **Auth.js v5** (Discord), and types generated from the bot's
OpenAPI spec with **openapi-typescript**.

---

## How it talks to the bot (read this first)

The dashboard never lets the browser touch the bot directly. It uses a
**backend-for-frontend (BFF)** pattern:

```
browser  ──▶  dashboard server (this app)  ──▶  benny /api/v1  ──▶  SQLite + caches
              · holds BENNY_API_TOKEN
              · forwards the user's Discord id as X-Actor-Id
```

- `BENNY_API_TOKEN` is a **server-only secret**. It is read solely in
  [`lib/api.ts`](./lib/api.ts), which is marked `import "server-only"`. It is
  never prefixed `NEXT_PUBLIC_` and never reaches a client component.
- Every bot request carries `Authorization: Bearer <BENNY_API_TOKEN>` and
  `X-Actor-Id: <signed-in user's Discord id>`.
- Browser code reaches the bot only through **server actions** (`actions.ts`
  files) and server components, which wrap `lib/api.ts`.

Authorization is enforced in three places:

1. `proxy.ts` gates `/dashboard/**` to authenticated sessions.
2. `lib/guards.ts` re-checks the `MANAGE_GUILD` permission (bit `0x20`) for the
   target guild in every per-guild page and mutation. That check reads the
   guild list stored in the session, which `lib/auth.ts` re-fetches from
   Discord once it is more than 5 minutes old.
3. The bot's API is the final enforcer: every `/guilds/{gid}` request checks
   that the `X-Actor-Id` user is the guild's owner or holds Administrator or
   Manage Server, resolved from Discord on the bot side (memoized for 60s), and
   answers `403` otherwise. The bot also enforces every input limit.

---

## Local development

### Prerequisites

- Node 20+ and `bun`.
- A running **benny-rs** instance with `dashboard_api_token` set in its
  `config.json` (otherwise `/api/v1/*` returns `404`). See the bot's
  `docs/dashboard-api.md`.
- A **Discord application** for OAuth (below).

### 1. Discord OAuth application

In the [Discord Developer Portal](https://discord.com/developers/applications) →
your app → **OAuth2**:

- **Redirect URIs** (add both):
  - `http://localhost:3000/api/auth/callback/discord` (local dev)
  - `https://your-dashboard-domain.com/api/auth/callback/discord` (prod)
- **Scopes used by the dashboard:** `identify guilds`.
- Copy the **Client ID** and **Client Secret** into the env vars below.

### 2. Environment

```bash
cp .env.example .env.local
```

| Variable                        | Where it's used        | Purpose                                                                 |
| ------------------------------- | ---------------------- | ----------------------------------------------------------------------- |
| `AUTH_DISCORD_ID`               | server                 | Discord OAuth client id                                                  |
| `AUTH_DISCORD_SECRET`           | server                 | Discord OAuth client secret                                             |
| `AUTH_SECRET`                   | server                 | Session encryption secret. Generate with `openssl rand -hex 32`         |
| `BENNY_API_BASE_URL`            | server                 | Bot API base **including `/api/v1`**, e.g. `http://127.0.0.1:8080/api/v1` |
| `BENNY_API_TOKEN`               | server (**secret**)    | The bot's `dashboard_api_token`. Never exposed to the browser.          |
| `NEXT_PUBLIC_DISCORD_CLIENT_ID` | browser (public)       | Bot application id, used only to build "invite bot" links               |
| `NEXT_PUBLIC_SITE_URL`          | server                 | Dashboard origin for Open Graph URLs. Defaults to the Vercel production URL, then localhost |

### 3. Run

```bash
bun install
bun run dev
```

Open <http://localhost:3000>. Sign in with Discord, then pick a server you
manage.

---

## Scripts

| Command              | Description                                              |
| -------------------- | ------------------------------------------------------- |
| `bun run dev`        | Start the dev server (Turbopack)                        |
| `bun run build`      | Production build                                        |
| `bun run start`      | Serve the production build                              |
| `bun run lint`       | ESLint                                                  |
| `bun run typecheck`  | `tsc --noEmit`                                          |
| `bun run gen:api`    | Regenerate API types from `openapi/benny-api.yaml`      |

### Regenerating API types

The bot's contract is vendored at [`openapi/benny-api.yaml`](./openapi/benny-api.yaml)
and types are generated into [`lib/api-schema.ts`](./lib/api-schema.ts). When the
bot's spec changes, copy the new `openapi.yaml` over the vendored file and run:

```bash
bun run gen:api
```

---

## Deploying to Vercel

1. Import the repo into Vercel (framework preset: **Next.js**).
2. Set the environment variables under **Settings → Environment Variables**:
   - `AUTH_DISCORD_ID`, `AUTH_DISCORD_SECRET`, `AUTH_SECRET`: all environments.
   - `BENNY_API_BASE_URL`: the publicly reachable bot API URL **including
     `/api/v1`**. The bot binds to loopback, so expose it via a Cloudflare Tunnel
     or reverse proxy (see the bot's `docs/dashboard-api.md`).
   - `BENNY_API_TOKEN`: mark it **Sensitive**. This is a server secret; do **not**
     give it a `NEXT_PUBLIC_` name.
   - `NEXT_PUBLIC_DISCORD_CLIENT_ID`: safe to expose, used for invite links.
3. Add the production callback URL
   (`https://your-domain.com/api/auth/callback/discord`) to the Discord app's
   redirect URIs.
4. Auth.js detects the deployment URL automatically on Vercel. For a custom
   domain you can also set `AUTH_URL=https://your-domain.com`.

---

## Project structure

```
app/
  (marketing)/page.tsx            landing page
  api/auth/[...nextauth]/route.ts Auth.js handler
  actions/auth.ts                 sign in / out server actions
  dashboard/
    page.tsx                      guild picker (manageable ∩ bot guilds)
    [guildId]/
      layout.tsx                  MANAGE_GUILD check + channel/role directory
      page.tsx                    overview
      prefixes/ roles/ tags/      general config
      welcome/ goodbye/ logging/  messages
      levels/ starboard/          engagement (levels = config + rewards + editable XP)
      giveaways/                  engagement (start, end early, reroll)
      sentinel/ automod/          safety
      moderation/                 safety (mute role, warn policy, cases, infractions)
      music/                      live playback state, transport controls, add/remove queued tracks
components/
  ui/                             design-system primitives (Catppuccin Mocha tokens in app/globals.css)
  dashboard/                      sidebar, module list, channel/role pickers
  brand/  auth/
lib/
  auth.ts          Auth.js config (Discord, manageable-guild resolution)
  api.ts           server-only BFF client (injects token + X-Actor-Id)
  guards.ts        session + MANAGE_GUILD re-checks
  permissions.ts   MANAGE_GUILD bit helper
  actions.ts       mutation wrapper (authz + error normalisation + revalidate)
proxy.ts           gates /dashboard/**
openapi/           vendored bot spec (mirrors the bot's docs/openapi.yaml)
```

`openapi/benny-api.yaml` is a byte-for-byte copy of `docs/openapi.yaml` in the
benny-rs repo. When the bot's API changes, update both files and re-run
`bun run gen:api` — `lib/api-schema.ts` is generated, never hand-edited.
