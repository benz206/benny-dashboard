"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { Button, buttonVariants } from "@/components/ui/button";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const digest =
    error instanceof Error && "digest" in error && typeof error.digest === "string"
      ? error.digest
      : null;

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-6 px-6 text-center">
      <Logo />
      <div className="space-y-1.5">
        <h1 className="text-2xl font-semibold tracking-[-0.02em] text-ink-bright">
          Something went wrong
        </h1>
        <p className="text-sm text-ink-muted">benny couldn&rsquo;t load this page. Try again in a moment.</p>
        {digest ? <p className="font-mono text-xs text-ink-faint">Error {digest}</p> : null}
      </div>
      <div className="flex items-center gap-2.5">
        <Button size="sm" onClick={() => retry()}>
          Try again
        </Button>
        <Link href="/" className={buttonVariants({ variant: "secondary", size: "sm" })}>
          Back home
        </Link>
      </div>
    </div>
  );
}
