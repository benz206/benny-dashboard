import Link from "next/link";
import {
  DoorOpen,
  Gavel,
  Music,
  Radar,
  Star,
  Tag,
  TrendingUp,
  UsersRound,
} from "lucide-react";
import { auth } from "@/lib/auth";
import { Logo } from "@/components/brand/logo";
import { SignInButton } from "@/components/auth/auth-buttons";
import { buttonVariants } from "@/components/ui/button";
import { DiscordPreview } from "@/components/discord/discord-preview";

const MODULES = [
  { icon: Radar, name: "Sentinel", blurb: "Toxicity scoring with per-category thresholds and auto-cleanup." },
  { icon: Gavel, name: "Moderation", blurb: "Case log, timed mutes and the mute role." },
  { icon: Tag, name: "Tags", blurb: "Custom TagScript responders, created and edited inline." },
  { icon: DoorOpen, name: "Welcome", blurb: "Greet new members with templated messages or rich embeds." },
  { icon: TrendingUp, name: "Levels", blurb: "XP for chatting, a leaderboard and role rewards at milestones." },
  { icon: UsersRound, name: "Roles", blurb: "Autoroles on join and sticky roles across rejoins." },
  { icon: Star, name: "Starboard", blurb: "Mirror the messages your members react to the most." },
  { icon: Music, name: "Music", blurb: "See what's playing and drive the player from the browser." },
];

const HIGHLIGHTS = [
  { k: "Live", v: "Changes apply immediately. The bot does not need a restart." },
  { k: "Private", v: "Your bot token never reaches the browser. Calls are signed server-side." },
  { k: "Visual", v: "Welcome, goodbye and tag messages render in Discord as you type." },
];

const HERO_EMBED = {
  color: 0xcba6f7,
  title: "Server rules",
  description:
    "• Be decent to each other\n• Keep it on-topic\n• **Sentinel** is on, so flagged messages get removed",
  footer: { text: "benny" },
};

export default async function LandingPage() {
  const session = await auth();
  const authed = Boolean(session?.user?.id);

  const cta = authed ? (
    <Link href="/dashboard" className={buttonVariants()}>
      Open dashboard
    </Link>
  ) : (
    <SignInButton />
  );

  return (
    <div className="relative">
      <header className="glass sticky top-0 z-40 border-b border-line">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-6">
          <Logo />
          <nav className="flex items-center gap-1 sm:gap-2">
            <Link
              href="#modules"
              className="hidden rounded-md px-3 py-1.5 text-sm text-ink-muted transition-colors hover:text-ink-bright sm:block"
            >
              Modules
            </Link>
            <Link
              href="#architecture"
              className="hidden rounded-md px-3 py-1.5 text-sm text-ink-muted transition-colors hover:text-ink-bright sm:block"
            >
              Architecture
            </Link>
            {authed ? (
              <Link href="/dashboard" className={buttonVariants({ size: "sm" })}>
                Open dashboard
              </Link>
            ) : (
              <SignInButton size="sm" label="Sign in" />
            )}
          </nav>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-6 pb-20 pt-16 sm:pt-24">
        <div className="grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="rise">
            <p className="text-sm font-medium text-signal">benny dashboard</p>
            <h1 className="mt-4 text-mega font-semibold text-ink-bright [text-wrap:balance]">
              Configure benny for every server.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-muted">
              Moderation, the Sentinel toxicity filter, welcome messages, tags and prefixes, all in
              one place. Messages render exactly as Discord will post them while you edit.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-2.5">
              {cta}
              <Link href="#modules" className={buttonVariants({ variant: "secondary" })}>
                Browse modules
              </Link>
            </div>
          </div>

          <div className="rise panel overflow-hidden" style={{ animationDelay: "100ms" }}>
            <div className="flex h-10 items-center justify-between border-b border-line px-4">
              <span className="text-xs font-medium text-ink-muted">Welcome message</span>
              <span className="text-xs text-ink-faint">Live preview</span>
            </div>
            <DiscordPreview
              channelName="welcome"
              content={
                "Welcome {user.mention} to **{server}**!\nYou're member **#{server.membercount}**. Say hi in {channel}."
              }
              embed={HERO_EMBED}
            />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-20">
        <div className="panel grid divide-line md:grid-cols-3 md:divide-x max-md:divide-y">
          {HIGHLIGHTS.map((h) => (
            <div key={h.k} className="p-6">
              <p className="text-sm font-semibold text-ink-bright">{h.k}</p>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{h.v}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="modules" className="mx-auto max-w-6xl scroll-mt-20 px-6 pb-20">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-signal">Modules</p>
            <h2 className="mt-2 text-display font-semibold text-ink-bright">
              What you can configure
            </h2>
          </div>
          <p className="max-w-xs text-sm leading-relaxed text-ink-muted">
            Each module maps to a section of benny&rsquo;s configuration. Manage one server or many.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {MODULES.map((m) => {
            const Icon = m.icon;
            return (
              <div key={m.name} className="panel p-5">
                <span className="grid size-9 place-items-center rounded-lg bg-signal/12">
                  <Icon className="size-4.5 text-signal" strokeWidth={1.75} aria-hidden />
                </span>
                <h3 className="mt-5 text-[0.9375rem] font-semibold text-ink-bright">{m.name}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{m.blurb}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section id="architecture" className="mx-auto max-w-6xl scroll-mt-20 px-6 pb-20">
        <div className="panel grid gap-10 p-8 md:grid-cols-[0.9fr_1.1fr] md:p-10">
          <div>
            <p className="text-sm font-medium text-signal">Architecture</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-ink-bright">
              The bot token stays on the server
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-ink-muted">
              The dashboard talks to benny through a backend-for-frontend. The browser only ever
              calls this app&rsquo;s own server; the bot&rsquo;s API token and your Discord user id
              are attached server-side, then forwarded over a private connection.
            </p>
          </div>
          <div className="flex items-center">
            <div className="w-full divide-y divide-line overflow-hidden rounded-lg border border-line">
              {[
                { from: "Browser", note: "No secrets" },
                { from: "Dashboard server", note: "Attaches token and user id" },
                { from: "benny /api/v1", note: "Applies the change" },
              ].map((row, i) => (
                <div key={row.from} className="flex items-center gap-4 bg-canvas/40 px-4 py-3.5">
                  <span className="grid size-7 shrink-0 place-items-center rounded-md bg-surface-2 text-xs font-medium text-ink-bright tabular-nums">
                    {i + 1}
                  </span>
                  <span className="text-sm font-medium text-ink-bright">{row.from}</span>
                  <span className="ml-auto text-xs text-ink-faint">{row.note}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-24">
        <div className="panel flex flex-col items-start justify-between gap-6 p-8 sm:flex-row sm:items-center md:p-10">
          <div>
            <h2 className="text-2xl font-semibold tracking-[-0.02em] text-ink-bright">
              Get started
            </h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-muted">
              Sign in with Discord. The dashboard reads only your user id and server list, then
              shows the servers you can manage.
            </p>
          </div>
          {cta}
        </div>
      </section>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-8 sm:flex-row">
          <Logo />
          <p className="text-xs text-ink-faint">Dashboard for the benny Discord bot</p>
        </div>
      </footer>
    </div>
  );
}
