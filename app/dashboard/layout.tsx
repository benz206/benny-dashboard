import Link from "next/link";
import { requireSession } from "@/lib/guards";
import { Logo } from "@/components/brand/logo";
import { SignOutButton } from "@/components/auth/auth-buttons";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireSession();
  const name = session.user?.name ?? "Operator";
  const avatar = session.user?.image ?? null;

  return (
    <div className="flex min-h-full flex-col">
      <header className="sticky top-0 z-40 border-b border-line/70 bg-canvas/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-6">
          <Link href="/dashboard" className="flex items-center gap-3">
            <Logo />
            <span className="hidden font-mono text-[0.6875rem] uppercase tracking-[0.16em] text-ink-faint sm:inline">
              / control plane
            </span>
          </Link>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2.5 rounded-full border border-line bg-surface py-1 pl-1 pr-3">
              {avatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={avatar}
                  alt=""
                  width={26}
                  height={26}
                  className="size-6.5 rounded-full"
                />
              ) : (
                <span className="grid size-6.5 place-items-center rounded-full bg-surface-2 font-mono text-xs text-ink-muted">
                  {name.slice(0, 1).toUpperCase()}
                </span>
              )}
              <span className="max-w-32 truncate text-sm text-ink">{name}</span>
            </div>
            <SignOutButton />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-10">{children}</main>
    </div>
  );
}
