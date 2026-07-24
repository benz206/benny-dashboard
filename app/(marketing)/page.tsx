import Link from "next/link";
import { auth } from "@/lib/auth";
import { Logo } from "@/components/brand/logo";
import { SignInButton } from "@/components/auth/auth-buttons";
import { buttonVariants } from "@/components/ui/button";
import { StatusDot } from "@/components/ui/badge";
import { DiscordPreview } from "@/components/discord/discord-preview";

const MODULES = [
  { id: "01", name: "Sentinel", blurb: "Toxicity scoring with per-category thresholds and auto-cleanup." },
  { id: "02", name: "Moderation", blurb: "Case log, timed mutes and the mute role." },
  { id: "03", name: "Tags", blurb: "Custom TagScript responders, created and edited inline." },
  { id: "04", name: "Welcome", blurb: "Greet new members with templated messages or rich embeds." },
  { id: "05", name: "Goodbye", blurb: "Send a parting message when members leave the server." },
  { id: "06", name: "Roles", blurb: "Autoroles on join and sticky roles across rejoins." },
  { id: "07", name: "Prefixes", blurb: "Up to fifteen custom command prefixes per server." },
  { id: "08", name: "Logging", blurb: "Forward server events to a Discord webhook of your choice." },
];

const FEATURES = ["Sentinel filter", "TagScript", "Rich embeds", "Per-server config"];

const HIGHLIGHTS = [
  { k: "Live", v: "Changes apply immediately. The bot does not need a restart." },
  { k: "Private", v: "Your bot token never reaches the browser. Calls are signed server-side." },
  { k: "Visual", v: "Welcome, goodbye and tag messages render in Discord as you type." },
];

const HERO_EMBED = {
  color: 0xf5283a,
  title: "Server rules",
  description:
    "• Be decent to each other\n• Keep it on-topic\n• **Sentinel** is on, so flagged messages get removed",
  footer: { text: "benny" },
};

export default async function LandingPage() {
  const session = await auth();
  const authed = Boolean(session?.user?.id);

  return (
    <div className="relative">
      {/* top bar */}
      <header className="sticky top-0 z-40 border-b border-line/60 glass">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <Logo />
          <nav className="flex items-center gap-1.5 sm:gap-3">
            <Link
              href="#modules"
              className="hidden rounded-lg px-3 py-2 text-sm text-ink-muted transition-colors hover:text-ink sm:block"
            >
              Modules
            </Link>
            <Link
              href="#architecture"
              className="hidden rounded-lg px-3 py-2 text-sm text-ink-muted transition-colors hover:text-ink sm:block"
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

      {/* hero */}
      <section className="mx-auto max-w-6xl px-6 pb-24 pt-20 sm:pt-28">
        <div className="grid items-center gap-16 lg:grid-cols-[1.04fr_0.96fr]">
          <div className="rise" style={{ animationDelay: "60ms" }}>
            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/60 px-3 py-1.5 font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-ink-muted backdrop-blur-sm">
              <StatusDot state="signal" pulse /> benny dashboard
            </span>
            <h1 className="mt-7 font-display text-mega font-bold tracking-[-0.035em] text-ink-bright [text-wrap:balance]">
              Configure benny for{" "}
              <span className="text-gradient inline-block whitespace-nowrap">every server.</span>
            </h1>
            <p className="mt-7 max-w-xl text-lg leading-relaxed text-ink-muted">
              Moderation, the Sentinel toxicity filter, welcome messages, tags and prefixes, all in
              one place. Messages render exactly as Discord will post them while you edit.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              {authed ? (
                <Link href="/dashboard" className={buttonVariants()}>
                  Open dashboard
                </Link>
              ) : (
                <SignInButton />
              )}
              <Link href="#modules" className={buttonVariants({ variant: "secondary" })}>
                Browse modules
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap gap-2">
              {FEATURES.map((f) => (
                <span
                  key={f}
                  className="inline-flex items-center gap-1.5 rounded-full border border-line bg-canvas-deep/40 px-3 py-1 text-xs text-ink-muted"
                >
                  <span className="size-1 rounded-full bg-signal" />
                  {f}
                </span>
              ))}
            </div>
          </div>

          {/* live preview of what benny posts */}
          <div className="relative rise" style={{ animationDelay: "160ms" }}>
            <div
              aria-hidden
              className="absolute -inset-8 -z-10 rounded-[2rem] bg-[radial-gradient(58%_55%_at_72%_8%,color-mix(in_oklch,var(--color-signal)_28%,transparent),transparent_72%)] blur-xl"
            />
            <div className="panel signal-glow overflow-hidden p-2.5">
              {/* faux app chrome */}
              <div className="flex items-center justify-between px-2.5 pb-2.5 pt-1">
                <div className="flex items-center gap-1.5">
                  <span className="size-2.5 rounded-full bg-danger/70" />
                  <span className="size-2.5 rounded-full bg-idle/70" />
                  <span className="size-2.5 rounded-full bg-online/70" />
                </div>
                <span className="inline-flex items-center gap-1.5 font-mono text-[0.625rem] uppercase tracking-[0.16em] text-signal-deep">
                  <StatusDot state="signal" pulse /> live preview
                </span>
              </div>
              <DiscordPreview
                channelName="welcome"
                content={
                  "Welcome {user.mention} to **{server}**!\nYou're member **#{server.membercount}**. Say hi in {channel}."
                }
                embed={HERO_EMBED}
              />
            </div>

            {/* floating accent chip */}
            <div className="absolute -bottom-5 -left-5 hidden items-center gap-2.5 rounded-xl border border-line bg-surface/90 px-3.5 py-2.5 shadow-[0_20px_40px_-20px_oklch(0_0_0/0.9)] backdrop-blur-md sm:flex">
              <span className="grid size-7 place-items-center rounded-lg bg-signal/15 text-signal">
                <svg viewBox="0 0 24 24" fill="none" className="size-4" aria-hidden>
                  <path d="m4 12 5 5L20 6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <span className="leading-tight">
                <span className="block font-mono text-[0.625rem] uppercase tracking-wider text-ink-faint">auto-moderated</span>
                <span className="block text-sm font-semibold text-ink-bright">1,248 members</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* highlights */}
      <section className="mx-auto max-w-6xl px-6 pb-24">
        <div className="grid gap-4 md:grid-cols-3">
          {HIGHLIGHTS.map((h) => (
            <div key={h.k} className="panel p-6">
              <p className="font-display text-sm font-bold uppercase tracking-[0.14em] text-signal-deep">
                {h.k}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-ink-muted">{h.v}</p>
            </div>
          ))}
        </div>
      </section>

      {/* modules */}
      <section id="modules" className="mx-auto max-w-6xl scroll-mt-20 px-6 pb-24">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow text-signal-deep">Modules</p>
            <h2 className="mt-3 font-display text-display font-bold tracking-[-0.03em] text-ink-bright">
              What you can configure
            </h2>
          </div>
          <p className="max-w-xs text-sm leading-relaxed text-ink-muted">
            Each module maps to a section of benny&rsquo;s configuration. Manage one server or many.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {MODULES.map((m) => (
            <div key={m.id} className="panel card-hover group flex flex-col p-6">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs tracking-widest text-ink-faint">{m.id}</span>
                <span className="text-ink-faint transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-signal">
                  →
                </span>
              </div>
              <h3 className="mt-10 font-display text-lg font-bold tracking-[-0.01em] text-ink-bright">
                {m.name}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">{m.blurb}</p>
            </div>
          ))}
        </div>
      </section>

      {/* architecture */}
      <section id="architecture" className="mx-auto max-w-6xl scroll-mt-20 px-6 pb-24">
        <div className="panel overflow-hidden">
          <div className="grid gap-10 p-8 md:grid-cols-[0.9fr_1.1fr] md:p-12">
            <div>
              <p className="eyebrow text-signal-deep">Architecture</p>
              <h2 className="mt-3 font-display text-2xl font-bold tracking-[-0.02em] text-ink-bright">
                The bot token stays on the server
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-ink-muted">
                The dashboard talks to benny through a backend-for-frontend. The browser only ever
                calls this app&rsquo;s own server; the bot&rsquo;s API token and your Discord user id
                are attached server-side, then forwarded over a private connection.
              </p>
            </div>
            <div className="flex items-center">
              <div className="w-full space-y-3">
                {[
                  { from: "browser", note: "no secrets" },
                  { from: "dashboard server", note: "attaches token and user id" },
                  { from: "benny /api/v1", note: "applies the change" },
                ].map((row, i) => (
                  <div
                    key={row.from}
                    className="flex items-center gap-4 rounded-xl border border-line bg-canvas-deep/40 px-4 py-3.5"
                  >
                    <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-surface-2 font-mono text-xs text-signal-deep">
                      {i + 1}
                    </span>
                    <span className="font-mono text-sm text-ink">{row.from}</span>
                    <span className="ml-auto text-xs text-ink-faint">{row.note}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* final CTA */}
      <section className="mx-auto max-w-6xl px-6 pb-28">
        <div className="panel signal-glow relative overflow-hidden px-8 py-14 text-center sm:px-12">
          <div
            aria-hidden
            className="absolute inset-x-0 -top-1/2 h-full bg-[radial-gradient(50%_60%_at_50%_100%,color-mix(in_oklch,var(--color-signal)_22%,transparent),transparent_70%)]"
          />
          <h2 className="relative font-display text-display font-bold tracking-[-0.03em] text-ink-bright [text-wrap:balance]">
            Get started
          </h2>
          <p className="relative mx-auto mt-4 max-w-md text-sm leading-relaxed text-ink-muted">
            Sign in with Discord. The dashboard reads only your user id and server list, then shows
            the servers you can manage.
          </p>
          <div className="relative mt-8 flex justify-center">
            {authed ? (
              <Link href="/dashboard" className={buttonVariants()}>
                Open dashboard
              </Link>
            ) : (
              <SignInButton />
            )}
          </div>
        </div>
      </section>

      {/* footer */}
      <footer className="border-t border-line/60">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-10 sm:flex-row">
          <Logo />
          <p className="font-mono text-xs text-ink-faint">dashboard for the benny Discord bot</p>
        </div>
      </footer>
    </div>
  );
}
