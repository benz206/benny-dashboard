import type { ReactNode } from "react";
import { cn } from "./cn";

type Tone = "info" | "success" | "danger";

const tones: Record<Tone, { wrap: string; mark: string; label: string }> = {
  info: {
    wrap: "border-line bg-surface-2/50",
    mark: "bg-ink-faint",
    label: "text-ink-muted",
  },
  success: {
    wrap: "border-[color-mix(in_oklch,var(--color-online)_30%,transparent)] bg-[color-mix(in_oklch,var(--color-online)_8%,transparent)]",
    mark: "bg-online",
    label: "text-online",
  },
  danger: {
    wrap: "border-[color-mix(in_oklch,var(--color-danger)_32%,transparent)] bg-[color-mix(in_oklch,var(--color-danger)_8%,transparent)]",
    mark: "bg-danger",
    label: "text-danger",
  },
};

/** Inline status banner for form results and notices. */
export function Callout({
  tone = "info",
  title,
  children,
  className,
}: {
  tone?: Tone;
  title?: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  const t = tones[tone];
  return (
    <div
      role={tone === "danger" ? "alert" : "status"}
      className={cn("flex gap-3 rounded-md border px-3.5 py-3 text-sm", t.wrap, className)}
    >
      <span className={cn("mt-1.5 size-1.5 shrink-0 rounded-full", t.mark)} />
      <div className="space-y-0.5">
        {title ? <p className={cn("font-semibold", t.label)}>{title}</p> : null}
        {children ? <div className="text-ink-muted">{children}</div> : null}
      </div>
    </div>
  );
}
