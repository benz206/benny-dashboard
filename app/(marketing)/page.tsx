import Link from "next/link";
import {
  AlarmClock,
  BookOpen,
  DoorOpen,
  Eraser,
  Gavel,
  Gift,
  Languages,
  type LucideIcon,
  Music,
  PanelsTopLeft,
  Radar,
  ScanText,
  ScrollText,
  ShieldCheck,
  Siren,
  Star,
  Tag,
  TrendingUp,
  UsersRound,
} from "lucide-react";
import { auth } from "@/lib/auth";
import { botInviteUrl } from "@/lib/guilds";
import { SignInButton } from "@/components/auth/auth-buttons";
import { buttonVariants } from "@/components/ui/button";
import { DiscordPreview } from "@/components/discord/discord-preview";
import { DemoScene } from "@/components/discord/demo-scene";
import { DEMOS } from "@/components/discord/demos";
import { WELCOME_DEFAULT } from "@/lib/templates";

type Feature = { icon: LucideIcon; name: string; blurb: string };
type FeatureGroup = { eyebrow: string; title: string; blurb: string; items: Feature[] };

const FEATURE_GROUPS: FeatureGroup[] = [
  {
    eyebrow: "Safety",
    title: "Keep the server safe",
    blurb: "Moderation tools that record everything and clean up after themselves.",
    items: [
      {
        icon: Gavel,
        name: "Moderation",
        blurb:
          "Warn, kick, ban, mute and time out with a numbered case log. Temporary bans and mutes lift on their own, and warnings can escalate automatically.",
      },
      {
        icon: ShieldCheck,
        name: "Automod",
        blurb:
          "Filter invites, links, mass mentions and spam. Offending messages are deleted, and you choose what happens to the sender.",
      },
      {
        icon: Siren,
        name: "Anti-raid",
        blurb:
          "Detect floods of joins and set a minimum account age, then respond with the action you pick.",
      },
      {
        icon: Radar,
        name: "Sentinel",
        blurb:
          "Score messages for toxicity with a threshold per category. Alerts go to your mod channel, and flagged messages can be deleted automatically.",
      },
      {
        icon: Eraser,
        name: "Decancer",
        blurb: "Clean unreadable Unicode out of new members' nicknames as they join.",
      },
      {
        icon: ScrollText,
        name: "Logging",
        blurb:
          "Message edits and deletions, joins, leaves, bans and unbans, and channels and roles being created or deleted, posted to a webhook you choose.",
      },
    ],
  },
  {
    eyebrow: "Community",
    title: "Give members a reason to stay",
    blurb: "Greetings, roles and rewards that run without a moderator in the loop.",
    items: [
      {
        icon: DoorOpen,
        name: "Welcome and goodbye",
        blurb:
          "Greet arrivals and see off departures with a TagScript message, a custom embed, or both, previewed as Discord will show it.",
      },
      {
        icon: Tag,
        name: "Tags",
        blurb:
          "Custom commands written in TagScript, with variables, conditions, math, random picks, embeds, reactions, cooldowns and role or channel restrictions.",
      },
      {
        icon: UsersRound,
        name: "Roles",
        blurb: "Autoroles for new members, and sticky roles that come back when someone rejoins.",
      },
      {
        icon: TrendingUp,
        name: "Levels",
        blurb: "XP for chatting, a leaderboard, level-up announcements and role rewards.",
      },
      {
        icon: Star,
        name: "Starboard",
        blurb: "Repost the messages members star most, with the emoji and threshold you set.",
      },
      {
        icon: Gift,
        name: "Giveaways",
        blurb: "Button-entry giveaways with several winners, early endings and rerolls.",
      },
    ],
  },
  {
    eyebrow: "Utilities",
    title: "Handy in every channel",
    blurb: "Commands members reach for every day.",
    items: [
      {
        icon: AlarmClock,
        name: "Reminders",
        blurb: "Get a DM when a reminder is due.",
      },
      {
        icon: Languages,
        name: "Translate",
        blurb: "Translate text by command, or right-click any message to translate it to English.",
      },
      {
        icon: ScanText,
        name: "OCR",
        blurb: "Pull the text out of an image.",
      },
      {
        icon: BookOpen,
        name: "Dictionary",
        blurb: "Look up a word, with definitions grouped by part of speech.",
      },
      {
        icon: PanelsTopLeft,
        name: "Embed builder",
        blurb: "Build an embed step by step, preview it, then send it to any channel.",
      },
      {
        icon: Music,
        name: "Music",
        blurb:
          "Play from a link or a search and manage the queue in voice, or drive the player from the dashboard.",
      },
    ],
  },
];

const HIGHLIGHTS = [
  { k: "Live", v: "Changes apply as soon as you save. The bot never needs a restart." },
  { k: "Discord sign-in", v: "No new account. The dashboard sees only your Discord profile and server list." },
  { k: "Visual", v: "Welcome, goodbye and tag messages render as Discord will post them while you edit." },
];

const STEPS = [
  { title: "Add benny to your server", note: "Requires Manage Server" },
  { title: "Sign in with Discord", note: "Shows the servers you manage" },
  { title: "Turn on the modules you want", note: "Changes apply right away" },
];

export default async function LandingPage() {
  const session = await auth();
  const authed = Boolean(session?.user?.id);
  const clientId = process.env.NEXT_PUBLIC_DISCORD_CLIENT_ID;

  const ctas = (
    <div className="flex flex-wrap items-center gap-2.5">
      {clientId ? (
        <a href={botInviteUrl(clientId)} target="_blank" rel="noreferrer" className={buttonVariants()}>
          Add to Discord
        </a>
      ) : null}
      {authed ? (
        <Link href="/dashboard" className={buttonVariants({ variant: "secondary" })}>
          Open dashboard
        </Link>
      ) : (
        <SignInButton variant="secondary" label="Open dashboard" />
      )}
    </div>
  );

  const setUp = authed ? (
    <Link href="/dashboard" className={buttonVariants({ variant: "ghost", size: "sm" })}>
      Set this up
    </Link>
  ) : (
    <SignInButton variant="ghost" size="sm" label="Set this up" />
  );

  return (
    <>
      <section className="mx-auto max-w-6xl px-6 pb-20 pt-16 sm:pt-24">
        <div className="grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="rise">
            <p className="text-sm font-medium text-signal">Discord bot</p>
            <h1 className="mt-4 text-mega font-semibold text-ink-bright [text-wrap:balance]">
              Run your Discord server with one bot.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-muted">
              benny handles moderation, automod, toxicity filtering, welcomes, custom tags, levels,
              giveaways and music. Set it all up from a web dashboard instead of memorizing commands.
            </p>
            <div className="mt-8">{ctas}</div>
          </div>

          <div className="rise panel overflow-hidden" style={{ animationDelay: "100ms" }}>
            <div className="flex h-10 items-center justify-between border-b border-line px-4">
              <span className="text-xs font-medium text-ink-muted">Welcome message</span>
              <span className="text-xs text-ink-faint">Live preview</span>
            </div>
            <DiscordPreview channelName="welcome" content={WELCOME_DEFAULT.content} embed={WELCOME_DEFAULT.embed} />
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

      <div id="features" className="scroll-mt-20">
        {FEATURE_GROUPS.map((group) => {
          const demos = DEMOS.filter((d) => group.items.some((f) => f.name === d.feature));
          return (
            <section key={group.eyebrow} className="mx-auto max-w-6xl px-6 pb-20">
              <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-signal">{group.eyebrow}</p>
                  <h2 className="mt-2 text-display font-semibold text-ink-bright">{group.title}</h2>
                </div>
                <p className="max-w-xs text-sm leading-relaxed text-ink-muted">{group.blurb}</p>
              </div>

              {demos.length > 0 ? (
                <div className="mb-3 grid gap-3 lg:grid-cols-2">
                  {demos.map((demo) => (
                    <div key={demo.feature} className="panel flex flex-col overflow-hidden">
                      <DemoScene label={demo.label} channel={demo.channel} steps={demo.steps} />
                      {demo.caption ? (
                        <p className="border-t border-line px-4 py-2.5 font-mono text-xs break-words text-ink-faint">
                          {demo.caption}
                        </p>
                      ) : null}
                      <div className="mt-auto flex items-center justify-between gap-3 border-t border-line px-4 py-2">
                        <span className="text-xs font-medium text-ink-muted">{demo.feature}</span>
                        {setUp}
                      </div>
                    </div>
                  ))}
                </div>
              ) : null}

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {group.items.map((f) => {
                  const Icon = f.icon;
                  return (
                    <div key={f.name} className="panel p-5">
                      <span className="grid size-9 place-items-center rounded-lg bg-signal/12">
                        <Icon className="size-4.5 text-signal" strokeWidth={1.75} aria-hidden />
                      </span>
                      <h3 className="mt-5 text-[0.9375rem] font-semibold text-ink-bright">{f.name}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{f.blurb}</p>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      <section id="how-it-works" className="mx-auto max-w-6xl scroll-mt-20 px-6 pb-20">
        <div className="panel grid gap-10 p-8 md:grid-cols-[0.9fr_1.1fr] md:p-10">
          <div>
            <p className="text-sm font-medium text-signal">How it works</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-ink-bright">
              Running in a couple of minutes
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-ink-muted">
              Invite benny, then sign in to the dashboard with the same Discord account. Every server
              you can manage shows up, and each module has its own page.
            </p>
          </div>
          <div className="flex items-center">
            <ol className="w-full divide-y divide-line overflow-hidden rounded-lg border border-line">
              {STEPS.map((step, i) => (
                <li key={step.title} className="flex items-center gap-4 bg-canvas/40 px-4 py-3.5">
                  <span className="grid size-7 shrink-0 place-items-center rounded-md bg-surface-2 text-xs font-medium text-ink-bright tabular-nums">
                    {i + 1}
                  </span>
                  <span className="text-sm font-medium text-ink-bright">{step.title}</span>
                  <span className="ml-auto text-right text-xs text-ink-faint">{step.note}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-24">
        <div className="panel flex flex-col items-start justify-between gap-6 p-8 sm:flex-row sm:items-center md:p-10">
          <div>
            <h2 className="text-2xl font-semibold tracking-[-0.02em] text-ink-bright">
              Add benny to your server
            </h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-muted">
              It takes one click. Configure it from the dashboard whenever you&rsquo;re ready.
            </p>
          </div>
          {ctas}
        </div>
      </section>
    </>
  );
}
