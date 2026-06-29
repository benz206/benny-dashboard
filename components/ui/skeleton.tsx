import { cn } from "./cn";

/** A shimmering placeholder block used in loading states. */
export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-sm bg-[color-mix(in_oklch,var(--color-surface-2)_70%,transparent)]",
        className,
      )}
    />
  );
}
