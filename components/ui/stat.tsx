import type { ReactNode } from "react";
import { cn } from "./cn";

/** A labelled metric: large value over an optional caption. */
export function Stat({
  label,
  value,
  sub,
  className,
}: {
  label: string;
  value: ReactNode;
  sub?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("space-y-1", className)}>
      <p className="text-[0.8125rem] text-ink-muted">{label}</p>
      <p className="text-2xl font-semibold tabular-nums tracking-tight text-ink-bright">
        {value}
      </p>
      {sub ? <p className="text-xs text-ink-faint">{sub}</p> : null}
    </div>
  );
}
