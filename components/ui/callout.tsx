import type { ReactNode } from "react";
import { cn } from "./cn";

type Tone = "info" | "success" | "danger";

const tones: Record<Tone, { wrap: string; mark: string; label: string }> = {
  info: {
    wrap: "border-line bg-surface",
    mark: "bg-ink-faint",
    label: "text-ink-bright",
  },
  success: {
    wrap: "border-online/25 bg-online/8",
    mark: "bg-online",
    label: "text-online",
  },
  danger: {
    wrap: "border-danger/25 bg-danger/8",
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
      className={cn("flex gap-3 rounded-lg border px-4 py-3 text-sm", t.wrap, className)}
    >
      <span className={cn("mt-1.5 size-1.5 shrink-0 rounded-full", t.mark)} />
      <div className="space-y-0.5">
        {title ? <p className={cn("font-medium", t.label)}>{title}</p> : null}
        {children ? <div className="text-ink-muted">{children}</div> : null}
      </div>
    </div>
  );
}
