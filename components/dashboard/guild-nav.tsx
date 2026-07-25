"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/components/ui/cn";

type Item = { slug: string; label: string };
type Group = { heading: string | null; items: Item[] };

const GROUPS: Group[] = [
  { heading: null, items: [{ slug: "", label: "Overview" }] },
  {
    heading: "General",
    items: [
      { slug: "prefixes", label: "Prefixes" },
      { slug: "roles", label: "Roles" },
      { slug: "tags", label: "Tags" },
    ],
  },
  {
    heading: "Messages",
    items: [
      { slug: "welcome", label: "Welcome" },
      { slug: "goodbye", label: "Goodbye" },
      { slug: "logging", label: "Logging" },
    ],
  },
  {
    heading: "Engagement",
    items: [
      { slug: "levels", label: "Levels" },
      { slug: "starboard", label: "Starboard" },
      { slug: "giveaways", label: "Giveaways" },
    ],
  },
  {
    heading: "Safety",
    items: [
      { slug: "sentinel", label: "Sentinel" },
      { slug: "automod", label: "Automod" },
      { slug: "moderation", label: "Moderation" },
    ],
  },
  { heading: "Live", items: [{ slug: "music", label: "Music" }] },
];

export function GuildNav({ guildId }: { guildId: string }) {
  const pathname = usePathname();
  const base = `/dashboard/${guildId}`;

  return (
    <nav className="space-y-6">
      {GROUPS.map((group, i) => (
        <div key={group.heading ?? `g${i}`} className="space-y-1">
          {group.heading ? (
            <p className="eyebrow px-3 pb-1.5 text-ink-faint/80">{group.heading}</p>
          ) : null}
          {group.items.map((item) => {
            const href = item.slug ? `${base}/${item.slug}` : base;
            const active = pathname === href;
            return (
              <Link
                key={item.slug || "overview"}
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "group relative flex items-center gap-2.5 rounded-sm px-3 py-2 text-sm transition-colors",
                  active
                    ? "signal-wash font-semibold text-ink-bright"
                    : "text-ink-muted hover:bg-surface-2 hover:text-ink",
                )}
              >
                <span
                  className={cn(
                    "h-4 w-px rounded-full transition-colors",
                    active ? "bg-signal" : "bg-line group-hover:bg-line-strong",
                  )}
                />
                {item.label}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}
