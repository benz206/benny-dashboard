import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { SignInButton } from "@/components/auth/auth-buttons";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = { title: "Sign-in failed" };

export default function AuthErrorPage() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-6 px-6 text-center">
      <Logo />
      <div className="space-y-1.5">
        <h1 className="text-2xl font-semibold tracking-[-0.02em] text-ink-bright">
          Sign-in didn&rsquo;t finish
        </h1>
        <p className="max-w-sm text-sm text-ink-muted">
          benny couldn&rsquo;t finish signing you in with Discord. This is usually temporary,
          for example when Discord is busy. Try again in a minute.
        </p>
      </div>
      <div className="flex items-center gap-2.5">
        <SignInButton size="sm" label="Try again" />
        <Link href="/" className={buttonVariants({ variant: "secondary", size: "sm" })}>
          Back home
        </Link>
      </div>
    </div>
  );
}
