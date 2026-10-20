import { cn } from "./cn";

/** Placeholder block used in loading states. */
export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-md bg-surface-2/70",
        className,
      )}
    />
  );
}
