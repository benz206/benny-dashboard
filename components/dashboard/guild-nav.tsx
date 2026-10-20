"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  DoorClosed,
  DoorOpen,
  Gavel,
  Gift,
  LayoutGrid,
  type LucideIcon,
  Music,
  Radar,
  ScrollText,
  ShieldCheck,
  SquareSlash,
  Star,
  Tag,
  TrendingUp,
  UsersRound,
} from "lucide-react";
import { cn } from "@/components/ui/cn";

type Item = { slug: string; label: string; icon: LucideIcon };
type Group = { heading: string | null; items: Item[] };

const GROUPS: Group[] = [
  { heading: null, items: [{ slug: "", label: "Overview", icon: LayoutGrid }] },
  {
    heading: "General",
    items: [
      { slug: "prefixes", label: "Prefixes", icon: SquareSlash },
      { slug: "roles", label: "Roles", icon: UsersRound },
      { slug: "tags", label: "Tags", icon: Tag },
    ],
  },
  {
    heading: "Messages",
    items: [
      { slug: "welcome", label: "Welcome", icon: DoorOpen },
      { slug: "goodbye", label: "Goodbye", icon: DoorClosed },
      { slug: "logging", label: "Logging", icon: ScrollText },
    ],
  },
  {
    heading: "Engagement",
    items: [
      { slug: "levels", label: "Levels", icon: TrendingUp },
      { slug: "starboard", label: "Starboard", icon: Star },
      { slug: "giveaways", label: "Giveaways", icon: Gift },
    ],
  },
  {
    heading: "Safety",
    items: [
      { slug: "sentinel", label: "Sentinel", icon: Radar },
      { slug: "automod", label: "Automod", icon: ShieldCheck },
      { slug: "moderation", label: "Moderation", icon: Gavel },
    ],
  },
  { heading: "Live", items: [{ slug: "music", label: "Music", icon: Music }] },
];

export function GuildNav({ guildId, onNavigate }: { guildId: string; onNavigate?: () => void }) {
  const pathname = usePathname();
  const base = `/dashboard/${guildId}`;

  return (
    <nav className="space-y-5">
      {GROUPS.map((group, i) => (
        <div key={group.heading ?? `g${i}`} className="space-y-0.5">
          {group.heading ? <p className="eyebrow px-2.5 pb-1.5">{group.heading}</p> : null}
          {group.items.map((item) => {
            const href = item.slug ? `${base}/${item.slug}` : base;
            const active = pathname === href;
            const Icon = item.icon;
            return (
              <Link
                key={item.slug || "overview"}
                href={href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-8 items-center gap-2.5 rounded-md px-2.5 text-[0.8125rem] transition-colors",
                  active
                    ? "bg-surface-2 font-medium text-ink-bright"
                    : "text-ink-muted hover:bg-surface-2/50 hover:text-ink-bright",
                )}
              >
                <Icon
                  aria-hidden
                  className={cn("size-4 shrink-0", active ? "text-signal" : "text-ink-faint")}
                  strokeWidth={1.75}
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
