import Link from "next/link";
import { auth } from "@/lib/auth";
import { Logo } from "@/components/brand/logo";
import { SignInButton } from "@/components/auth/auth-buttons";
import { buttonVariants } from "@/components/ui/button";
import { StatusDot } from "@/components/ui/badge";
import { DiscordPreview } from "@/components/discord/discord-preview";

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

const HERO_EMBED = {
  color: 0xf5283a,
  title: "Before you post",
  description:
    "• Be decent to each other\n• Keep it on-topic\n• **Sentinel** is armed — toxicity gets cleaned up automatically",
  footer: { text: "benny • auto-moderation" },
};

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
        <div className="grid items-center gap-14 lg:grid-cols-[1.02fr_0.98fr]">
          <div>
            <p className="eyebrow mb-6 flex items-center gap-2 text-signal-deep">
              <StatusDot state="signal" pulse /> benny // control plane
            </p>
            <h1 className="font-display text-mega font-black uppercase leading-[0.92] tracking-[-0.035em] text-ink-bright [text-wrap:balance]">
              Run your server
              <br />
              <span className="text-signal">with a heavier hand.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-muted">
              Moderation, the Sentinel toxicity filter, welcome flows, tags and prefixes — all from
              one fast, unforgiving console. Every message you compose renders in Discord before it
              ever ships.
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

          {/* live preview — what benny actually posts */}
          <div className="relative">
            <div
              aria-hidden
              className="absolute -inset-4 -z-10 rounded-2xl bg-[radial-gradient(60%_60%_at_70%_0%,color-mix(in_oklch,var(--color-signal)_22%,transparent),transparent_70%)]"
            />
            <div className="panel signal-glow overflow-hidden p-2 shadow-[0_40px_120px_-40px_oklch(0_0_0/0.85)]">
              <div className="flex items-center justify-between px-3 py-2">
                <span className="eyebrow text-ink-faint">benny · #welcome</span>
                <span className="inline-flex items-center gap-1.5 font-mono text-[0.625rem] uppercase tracking-[0.16em] text-signal-deep">
                  <StatusDot state="signal" pulse /> live preview
                </span>
              </div>
              <DiscordPreview
                content={
                  "Welcome {user.mention} to **{server}**! 🔥\nYou're member **#{server.membercount}** — say hi in {channel}."
                }
                embed={HERO_EMBED}
              />
            </div>
          </div>
        </div>
      </section>

      {/* modules */}
      <section id="modules" className="mx-auto max-w-6xl scroll-mt-20 px-6 pb-24">
        <div className="mb-10 flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow text-signal-deep">Modules</p>
            <h2 className="mt-2 font-display text-display font-extrabold uppercase tracking-[-0.03em] text-ink-bright">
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
                <StatusDot
                  state="off"
                  className="transition-colors group-hover:[background:var(--color-signal)]"
                />
              </div>
              <h3 className="mt-8 font-display text-lg font-bold uppercase tracking-[-0.01em] text-ink-bright">
                {m.name}
              </h3>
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
            <h2 className="mt-3 font-display text-2xl font-bold uppercase tracking-[-0.02em] text-ink-bright">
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
              <span className="text-signal">→</span>
              <span className="rounded-sm border border-line px-2 py-1">dashboard server</span>
              <span className="text-signal">→</span>
              <span className="rounded-sm border border-line px-2 py-1">benny /api/v1</span>
            </div>
          </div>
        </div>
      </section>

      {/* footer */}
      <footer className="border-t border-line/70">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-8 sm:flex-row">
          <Logo />
          <p className="font-mono text-xs text-ink-faint">benny // control plane — crimson ops</p>
        </div>
      </footer>
    </div>
  );
}
