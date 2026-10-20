import type { LabelHTMLAttributes, ReactNode } from "react";
import { cn } from "./cn";

/** A labelled form field: label row (with optional hint/counter) over control. */
export function Field({
  label,
  htmlFor,
  hint,
  aside,
  error,
  children,
  className,
}: {
  label: ReactNode;
  htmlFor?: string;
  hint?: ReactNode;
  aside?: ReactNode;
  error?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <div className="flex items-baseline justify-between gap-3">
        <Label htmlFor={htmlFor}>{label}</Label>
        {aside ? (
          <span className="font-mono text-xs tabular-nums text-ink-faint">{aside}</span>
        ) : null}
      </div>
      {children}
      {error ? (
        <p className="text-[0.8125rem] text-danger">{error}</p>
      ) : hint ? (
        <p className="text-[0.8125rem] leading-relaxed text-ink-muted">{hint}</p>
      ) : null}
    </div>
  );
}

export function Label({ className, ...props }: LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label
      className={cn("text-[0.8125rem] font-medium text-ink-bright", className)}
      {...props}
    />
  );
}
