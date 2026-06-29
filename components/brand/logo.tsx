import { cn } from "@/components/ui/cn";

/** The benny reticle mark — a framed sentinel aperture with a live signal node. */
export function Mark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className={cn("size-7", className)}
    >
      <rect
        x="1.25"
        y="1.25"
        width="25.5"
        height="25.5"
        rx="7"
        stroke="var(--color-line-strong)"
        strokeWidth="1.25"
      />
      {/* corner reticle ticks */}
      <path
        d="M7 4.75V7H4.75M21 4.75V7h2.25M7 23.25V21H4.75M21 23.25V21h2.25"
        stroke="var(--color-signal)"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      {/* live node */}
      <circle cx="14" cy="14" r="3.25" fill="var(--color-signal)" />
      <circle cx="14" cy="14" r="6.25" stroke="var(--color-signal-deep)" strokeWidth="1.1" />
    </svg>
  );
}

/** Full lockup: mark + wordmark. */
export function Logo({
  className,
  showWordmark = true,
}: {
  className?: string;
  showWordmark?: boolean;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <Mark />
      {showWordmark ? (
        <span className="font-display text-[1.35rem] font-extrabold leading-none tracking-[-0.04em] text-ink-bright">
          benny
        </span>
      ) : null}
    </span>
  );
}
