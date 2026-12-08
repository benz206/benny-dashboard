import Link from "next/link";
import { auth } from "@/lib/auth";
import { botInviteUrl } from "@/lib/guilds";
import { Logo } from "@/components/brand/logo";
import { SignInButton } from "@/components/auth/auth-buttons";
import { buttonVariants } from "@/components/ui/button";

const navLink =
  "hidden rounded-md px-3 py-1.5 text-sm text-ink-muted transition-colors hover:text-ink-bright sm:block";

const footerLink = "text-sm text-ink-muted transition-colors hover:text-ink-bright";

export default async function MarketingLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  const authed = Boolean(session?.user?.id);
  const clientId = process.env.NEXT_PUBLIC_DISCORD_CLIENT_ID;

  return (
    <div className="relative">
      <header className="glass sticky top-0 z-40 border-b border-line">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-6">
          <Link href="/" aria-label="benny home">
            <Logo />
          </Link>
          <nav className="flex items-center gap-1 sm:gap-2">
            <Link href="/#features" className={navLink}>
              Features
            </Link>
            <Link href="/#how-it-works" className={navLink}>
              How it works
            </Link>
            <Link href="/pricing" className={navLink}>
              Pricing
            </Link>
            <Link href="/commands" className={navLink}>
              Commands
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

      {children}

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-8 sm:flex-row">
          <Logo />
          <nav className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
            {clientId ? (
              <a href={botInviteUrl(clientId)} target="_blank" rel="noreferrer" className={footerLink}>
                Add to Discord
              </a>
            ) : null}
            <Link href="/pricing" className={footerLink}>
              Pricing
            </Link>
            <Link href="/commands" className={footerLink}>
              Commands
            </Link>
            <Link href="/docs/tagscript" className={footerLink}>
              TagScript
            </Link>
            <Link href="/privacy" className={footerLink}>
              Privacy
            </Link>
            <Link href="/terms" className={footerLink}>
              Terms
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
