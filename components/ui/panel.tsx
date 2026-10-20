import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "./cn";

/** The base container. A bordered surface with an optional title and description. */
export function Panel({
  className,
  title,
  description,
  children,
  ...props
}: Omit<HTMLAttributes<HTMLDivElement>, "title"> & { title?: string; description?: ReactNode }) {
  return (
    <div className={cn("panel", className)} {...props}>
      {title ? (
        <div className="space-y-1">
          <h3 className="text-sm font-semibold text-ink-bright">{title}</h3>
          {description ? (
            <p className="text-[0.8125rem] leading-relaxed text-ink-muted">{description}</p>
          ) : null}
        </div>
      ) : null}
      {children}
    </div>
  );
}

/** Page heading: breadcrumb label, title, description, and optional actions. */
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
      <div className="space-y-1.5">
        {eyebrow ? <p className="text-[0.8125rem] text-ink-faint">{eyebrow}</p> : null}
        <h1 className="text-2xl font-semibold tracking-[-0.02em] text-ink-bright">{title}</h1>
        {description ? (
          <p className="max-w-prose text-sm leading-relaxed text-ink-muted">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
    </div>
  );
}
