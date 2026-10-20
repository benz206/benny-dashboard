import { cn } from "@/components/ui/cn";

/** The benny icon: a mauve rounded square with a ringed centre dot. */
export function Mark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className={cn("size-6", className)}
    >
      <rect width="28" height="28" rx="7" fill="var(--color-signal)" />
      <circle cx="14" cy="14" r="3.25" fill="var(--color-on-signal)" />
      <circle cx="14" cy="14" r="7" stroke="var(--color-on-signal)" strokeWidth="1.75" />
    </svg>
  );
}

/** Icon plus the benny wordmark. */
export function Logo({
  className,
  showWordmark = true,
}: {
  className?: string;
  showWordmark?: boolean;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <Mark />
      {showWordmark ? (
        <span className="text-[1.0625rem] font-semibold leading-none tracking-[-0.03em] text-ink-bright">
          benny
        </span>
      ) : null}
    </span>
  );
}
