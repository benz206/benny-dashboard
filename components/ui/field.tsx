"use client";

import { createContext, useContext, useId, type LabelHTMLAttributes, type ReactNode } from "react";
import { cn } from "./cn";

const FieldIdContext = createContext<string | undefined>(undefined);

export function useFieldControlId(id?: string): string | undefined {
  const fieldId = useContext(FieldIdContext);
  return id ?? fieldId;
}

/** A labelled form field: label row (with optional hint/counter) over control. */
export function Field({
  label,
  htmlFor,
  hint,
  aside,
  error,
  group = false,
  children,
  className,
}: {
  label: ReactNode;
  htmlFor?: string;
  hint?: ReactNode;
  aside?: ReactNode;
  error?: ReactNode;
  group?: boolean;
  children: ReactNode;
  className?: string;
}) {
  const generatedId = useId();
  const controlId = htmlFor ?? generatedId;
  const labelId = `${generatedId}-label`;
  return (
    <div className={cn("space-y-1.5", className)}>
      <div className="flex items-baseline justify-between gap-3">
        {group ? <Label id={labelId}>{label}</Label> : <Label htmlFor={controlId}>{label}</Label>}
        {aside ? (
          <span className="font-mono text-xs tabular-nums text-ink-faint">{aside}</span>
        ) : null}
      </div>
      {group ? (
        <div role="group" aria-labelledby={labelId}>
          {children}
        </div>
      ) : (
        <FieldIdContext value={controlId}>{children}</FieldIdContext>
      )}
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
