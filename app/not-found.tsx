import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-6 px-6 text-center">
      <Logo />
      <div className="space-y-1.5">
        <h1 className="text-2xl font-semibold tracking-[-0.02em] text-ink-bright">Page not found</h1>
        <p className="text-sm text-ink-muted">That page doesn&rsquo;t exist, or it moved.</p>
      </div>
      <Link href="/" className={buttonVariants({ variant: "secondary", size: "sm" })}>
        Back home
      </Link>
    </div>
  );
}
