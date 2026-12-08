import {
  DoorClosed,
  DoorOpen,
  Gavel,
  Gem,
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

export type ModuleItem = { slug: string; label: string; icon: LucideIcon };
type Group = { heading: string | null; items: ModuleItem[] };

export const MODULE_GROUPS: Group[] = [
  {
    heading: null,
    items: [
      { slug: "", label: "Overview", icon: LayoutGrid },
      { slug: "premium", label: "Premium", icon: Gem },
    ],
  },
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
