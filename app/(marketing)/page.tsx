import Link from "next/link";
import { auth } from "@/lib/auth";
import { Logo } from "@/components/brand/logo";
import { SignInButton } from "@/components/auth/auth-buttons";
import { buttonVariants } from "@/components/ui/button";
import { StatusDot } from "@/components/ui/badge";

const MODULES = [
  { id: "01", name: "Sentinel", blurb: "Toxicity scoring with per-category thresholds and auto-cleanup." },
  { id: "02", name: "Moderation", blurb: "Cases, timed mutes and the mute role — auditable and live." },
  { id: "03", name: "Tags", blurb: "Custom TagScript responders, created and edited inline." },
  { id: "04", name: "Welcome", blurb: "Greet new members with templated messages or rich embeds." },
  { id: "05", name: "Goodbye", blurb: "Send a parting message when members leave the server." },
  { id: "06", name: "Roles", blurb: "Autoroles on join and sticky roles across rejoins." },
  { id: "07", name: "Prefixes", blurb: "Up to fifteen custom command prefixes per guild." },
  { id: "08", name: "Logging", blurb: "Stream server events to a Discord webhook of your choice." },
];

export default async function LandingPage() {
  const session = await auth();
  const authed = Boolean(session?.user?.id);

  return (
    <div className="relative">
      {/* top bar */}
      <header className="sticky top-0 z-40 border-b border-line/70 bg-canvas/70 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <Logo />
          <nav className="flex items-center gap-3">
            <Link
              href="#modules"
              className="hidden text-sm text-ink-muted transition-colors hover:text-ink sm:block"
            >
              Modules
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
      <section className="mx-auto max-w-6xl px-6 pb-20 pt-16 sm:pt-24">
        <div className="grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <p className="eyebrow mb-6 flex items-center gap-2 text-signal-deep">
              <StatusDot state="signal" pulse /> benny // control plane
            </p>
            <h1 className="font-display text-mega font-extrabold text-ink-bright [text-wrap:balance]">
              Tune your bot like a precision instrument.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-muted">
              Prefixes, moderation, the Sentinel filter, welcome flows and tags — configured from
              one calm, fast console. Changes write straight into benny&rsquo;s live caches, so what
              you set is what runs.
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
            <p className="mt-6 font-mono text-xs text-ink-faint">
              Authorize with Discord · we only read your servers and identity.
            </p>
          </div>

          {/* instrument console */}
          <Console />
        </div>
      </section>

      {/* modules */}
      <section id="modules" className="mx-auto max-w-6xl scroll-mt-20 px-6 pb-24">
        <div className="mb-10 flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow text-signal-deep">Modules</p>
            <h2 className="mt-2 font-display text-display font-bold tracking-[-0.025em] text-ink-bright">
              Eight panels, one server.
            </h2>
          </div>
          <p className="hidden max-w-xs text-sm leading-relaxed text-ink-muted md:block">
            Each module maps to a section of benny&rsquo;s configuration. Manage one guild or many.
          </p>
        </div>

        <div className="grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {MODULES.map((m) => (
            <div
              key={m.id}
              className="group relative bg-surface p-6 transition-colors hover:bg-surface-2"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs tracking-widest text-ink-faint">{m.id}</span>
                <StatusDot state="off" className="transition-colors group-hover:[background:var(--color-signal)]" />
              </div>
              <h3 className="mt-8 font-display text-lg font-semibold text-ink-bright">{m.name}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">{m.blurb}</p>
            </div>
          ))}
        </div>
      </section>

      {/* security note */}
      <section className="mx-auto max-w-6xl px-6 pb-28">
        <div className="panel grid gap-8 p-8 md:grid-cols-[1fr_1.4fr] md:p-10">
          <div>
            <p className="eyebrow text-signal-deep">Architecture</p>
            <h2 className="mt-3 font-display text-2xl font-bold text-ink-bright">
              Your token never leaves the server.
            </h2>
          </div>
          <div className="space-y-4 text-sm leading-relaxed text-ink-muted">
            <p>
              The dashboard talks to benny through a backend-for-frontend. The browser only ever
              calls this app&rsquo;s own server; the bot&rsquo;s API token and your Discord identity
              are attached server-side, then forwarded to benny over a private channel.
            </p>
            <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-ink-faint">
              <span className="rounded-sm border border-line px-2 py-1">browser</span>
              <span className="text-signal-deep">→</span>
              <span className="rounded-sm border border-line px-2 py-1">dashboard server</span>
              <span className="text-signal-deep">→</span>
              <span className="rounded-sm border border-line px-2 py-1">benny /api/v1</span>
            </div>
          </div>
        </div>
      </section>

      {/* footer */}
      <footer className="border-t border-line/70">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-8 sm:flex-row">
          <Logo />
          <p className="font-mono text-xs text-ink-faint">benny // control plane — instrument panel</p>
        </div>
      </footer>
    </div>
  );
}

/** Decorative live-readout console for the hero. Static, atmospheric. */
function Console() {
  const rows = [
    { label: "gateway", value: "42 ms", dot: "online" as const },
    { label: "sentinel", value: "armed", dot: "signal" as const },
    { label: "moderation", value: "online", dot: "online" as const },
    { label: "tags.cache", value: "warm", dot: "online" as const },
    { label: "decancer", value: "idle", dot: "idle" as const },
  ];
  return (
    <div className="panel overflow-hidden p-1.5 shadow-[0_40px_120px_-40px_oklch(0_0_0/0.8)]">
      <div className="flex items-center justify-between border-b border-line px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="size-2.5 rounded-full bg-danger/70" />
          <span className="size-2.5 rounded-full bg-idle/70" />
          <span className="size-2.5 rounded-full bg-online/70" />
        </div>
        <span className="eyebrow">status · live</span>
      </div>
      <div className="space-y-px bg-line/60">
        {rows.map((r) => (
          <div
            key={r.label}
            className="flex items-center justify-between bg-surface px-4 py-3.5"
          >
            <span className="flex items-center gap-3">
              <StatusDot state={r.dot} pulse={r.dot === "online"} />
              <span className="font-mono text-sm text-ink-muted">{r.label}</span>
            </span>
            <span className="font-mono text-sm tabular-nums text-ink-bright">{r.value}</span>
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between px-4 py-3">
        <span className="font-mono text-[0.6875rem] text-ink-faint">uptime 99.98%</span>
        <span className="font-mono text-[0.6875rem] text-signal-deep">● recording</span>
      </div>
    </div>
  );
}
