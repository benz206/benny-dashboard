"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import { Check, ChevronsUpDown, CreditCard, Menu, Server, X } from "lucide-react";
import type { DiscordGuild } from "@/types/next-auth";
import { guildIconUrl, guildMonogram } from "@/lib/guilds";
import { Logo } from "@/components/brand/logo";
import { SignOutMenuItem } from "@/components/auth/auth-buttons";
import { GuildNav } from "@/components/dashboard/guild-nav";
import { AdvancedModeSwitch } from "@/components/dashboard/advanced-mode";
import { cn } from "@/components/ui/cn";

type SidebarGuild = Pick<DiscordGuild, "id" | "name" | "icon" | "owner">;

export function GuildIcon({ guild, size = "md" }: { guild: SidebarGuild; size?: "sm" | "md" }) {
  const box = size === "sm" ? "size-5 rounded-[5px] text-[0.5625rem]" : "size-7 rounded-md text-[0.625rem]";
  const url = guildIconUrl(guild, 64);
  if (url) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={url} alt="" className={cn("shrink-0 object-cover", box)} />;
  }
  return (
    <span
      className={cn(
        "grid shrink-0 place-items-center bg-surface-2 font-semibold text-ink-muted",
        box,
      )}
    >
      {guildMonogram(guild.name)}
    </span>
  );
}

function usePopover() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onDown(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return { open, setOpen, ref };
}

function GuildSwitcher({
  guilds,
  current,
}: {
  guilds: SidebarGuild[];
  current: SidebarGuild | undefined;
}) {
  const { open, setOpen, ref } = usePopover();

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex h-11 w-full items-center gap-2.5 rounded-lg border border-line bg-surface px-2 text-left transition-colors hover:border-line-strong"
      >
        {current ? (
          <GuildIcon guild={current} />
        ) : (
          <span className="grid size-7 place-items-center rounded-md bg-surface-2 text-ink-faint">
            <Server className="size-3.5" aria-hidden />
          </span>
        )}
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[0.8125rem] font-medium text-ink-bright">
            {current ? current.name : "Select a server"}
          </span>
          <span className="block text-[0.6875rem] text-ink-faint">
            {current ? (current.owner ? "Owner" : "Manager") : `${guilds.length} available`}
          </span>
        </span>
        <ChevronsUpDown className="size-3.5 shrink-0 text-ink-faint" aria-hidden />
      </button>

      {open ? (
        <div
          role="menu"
          className="absolute inset-x-0 top-full z-50 mt-1.5 overflow-hidden rounded-lg border border-line-strong/70 bg-surface p-1 shadow-xl shadow-black/40"
        >
          <div className="max-h-72 overflow-y-auto">
            {guilds.map((g) => (
              <Link
                key={g.id}
                href={`/dashboard/${g.id}`}
                role="menuitem"
                onClick={() => setOpen(false)}
                className="flex h-9 items-center gap-2.5 rounded-md px-2 text-[0.8125rem] text-ink hover:bg-surface-2 hover:text-ink-bright"
              >
                <GuildIcon guild={g} size="sm" />
                <span className="min-w-0 flex-1 truncate">{g.name}</span>
                {current?.id === g.id ? (
                  <Check className="size-3.5 shrink-0 text-signal" aria-hidden />
                ) : null}
              </Link>
            ))}
          </div>
          <div className="my-1 h-px bg-line" />
          <Link
            href="/dashboard"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="flex h-9 items-center gap-2.5 rounded-md px-2 text-[0.8125rem] text-ink-muted hover:bg-surface-2 hover:text-ink-bright"
          >
            <Server className="size-4 text-ink-faint" aria-hidden />
            All servers
          </Link>
        </div>
      ) : null}
    </div>
  );
}

function UserMenu({ user }: { user: { name: string; avatar: string | null } }) {
  const { open, setOpen, ref } = usePopover();
  const panelId = useId();

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={panelId}
        className="flex h-11 w-full items-center gap-2.5 rounded-lg px-2 text-left transition-colors hover:bg-surface-2"
      >
        {user.avatar ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={user.avatar} alt="" width={28} height={28} className="size-7 rounded-full" />
        ) : (
          <span className="grid size-7 place-items-center rounded-full bg-surface-2 text-xs text-ink-muted">
            {user.name.slice(0, 1).toUpperCase()}
          </span>
        )}
        <span className="min-w-0 flex-1 truncate text-[0.8125rem] text-ink-bright">{user.name}</span>
        <ChevronsUpDown className="size-3.5 shrink-0 text-ink-faint" aria-hidden />
      </button>

      {open ? (
        <div
          id={panelId}
          role="region"
          aria-label="Account"
          className="absolute inset-x-0 bottom-full z-50 mb-1.5 overflow-hidden rounded-lg border border-line-strong/70 bg-surface p-1 shadow-xl shadow-black/40"
        >
          <Link
            href="/dashboard/account"
            onClick={() => setOpen(false)}
            className="flex h-9 w-full items-center gap-2.5 rounded-md px-2 text-[0.8125rem] text-ink-muted hover:bg-surface-2 hover:text-ink-bright"
          >
            <CreditCard className="size-4 text-ink-faint" aria-hidden />
            Account and billing
          </Link>
          <div className="my-1 h-px bg-line" />
          <AdvancedModeSwitch />
          <div className="my-1 h-px bg-line" />
          <SignOutMenuItem />
        </div>
      ) : null}
    </div>
  );
}

export function Sidebar({
  guilds,
  user,
}: {
  guilds: SidebarGuild[];
  user: { name: string; avatar: string | null };
}) {
  const params = useParams<{ guildId?: string }>();
  const pathname = usePathname();
  const [openedOn, setOpenedOn] = useState<string | null>(null);
  const mobileOpen = openedOn === pathname;
  const guildId = params.guildId;
  const current = guildId ? guilds.find((g) => g.id === guildId) : undefined;

  const body = (
    <>
      <div className="px-3 pt-3">
        <GuildSwitcher guilds={guilds} current={current} />
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-3 py-5">
        {guildId ? (
          <GuildNav guildId={guildId} onNavigate={() => setOpenedOn(null)} />
        ) : (
          <nav>
            <Link
              href="/dashboard"
              className="flex h-8 items-center gap-2.5 rounded-md bg-surface-2 px-2.5 text-[0.8125rem] font-medium text-ink-bright"
            >
              <Server className="size-4 text-signal" strokeWidth={1.75} aria-hidden />
              Servers
            </Link>
          </nav>
        )}
      </div>

      <div className="border-t border-line px-3 py-3">
        <UserMenu user={user} />
      </div>
    </>
  );

  return (
    <>
      <header className="glass sticky top-0 z-40 flex h-14 items-center justify-between border-b border-line px-4 lg:hidden">
        <Link href="/dashboard">
          <Logo />
        </Link>
        <button
          type="button"
          onClick={() => setOpenedOn(mobileOpen ? null : pathname)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          className="grid size-9 place-items-center rounded-md text-ink-muted hover:bg-surface-2 hover:text-ink-bright"
        >
          {mobileOpen ? <X className="size-4.5" /> : <Menu className="size-4.5" />}
        </button>
      </header>

      {mobileOpen ? (
        <div className="fixed inset-0 top-14 z-30 flex flex-col bg-canvas-deep lg:hidden">{body}</div>
      ) : null}

      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-r border-line bg-canvas-deep lg:flex">
        <div className="flex h-14 items-center px-5">
          <Link href="/dashboard">
            <Logo />
          </Link>
        </div>
        {body}
      </aside>
    </>
  );
}
