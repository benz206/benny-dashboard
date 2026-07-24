import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "./cn";

/**
 * The base container. A bordered surface with an optional label in the
 * top-right corner.
 */
export function Panel({
  className,
  index,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement> & { index?: string }) {
  return (
    <div className={cn("panel", className)} {...props}>
      {index ? (
        <span className="eyebrow pointer-events-none absolute right-4 top-4 text-ink-faint/70">
          {index}
        </span>
      ) : null}
      {children}
    </div>
  );
}

/** Section heading: eyebrow label, title, and optional description. */
export function SectionHeading({
  eyebrow,
  title,
  description,
  actions,
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap items-end justify-between gap-4", className)}>
      <div className="space-y-2">
        {eyebrow ? <p className="eyebrow text-signal-deep">{eyebrow}</p> : null}
        <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] text-ink-bright">
          {title}
        </h2>
        {description ? (
          <p className="max-w-prose text-sm leading-relaxed text-ink-muted">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
    </div>
  );
}
