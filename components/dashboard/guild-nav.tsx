"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/components/ui/cn";
import { MODULE_GROUPS } from "@/components/dashboard/modules";

export function GuildNav({ guildId, onNavigate }: { guildId: string; onNavigate?: () => void }) {
  const pathname = usePathname();
  const base = `/dashboard/${guildId}`;

  return (
    <nav className="space-y-5">
      {MODULE_GROUPS.map((group, i) => (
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
