import type { ReactNode } from "react";
import { cn } from "./cn";

/** A labelled metric readout — mono value over a tracked caption. */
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
    <div className={cn("space-y-1.5", className)}>
      <p className="eyebrow">{label}</p>
      <p className="font-mono text-2xl font-medium tabular-nums tracking-tight text-ink-bright">
        {value}
      </p>
      {sub ? <p className="text-xs text-ink-faint">{sub}</p> : null}
    </div>
  );
}
