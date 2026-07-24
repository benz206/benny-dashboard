import type { ReactNode } from "react";
import { cn } from "./cn";

type Tone = "neutral" | "signal" | "online" | "idle" | "danger";

const tones: Record<Tone, string> = {
  neutral: "border-line text-ink-muted",
  signal:
    "border-[color-mix(in_oklch,var(--color-signal)_35%,transparent)] text-signal bg-[color-mix(in_oklch,var(--color-signal)_10%,transparent)]",
  online:
    "border-[color-mix(in_oklch,var(--color-online)_35%,transparent)] text-online bg-[color-mix(in_oklch,var(--color-online)_10%,transparent)]",
  idle: "border-[color-mix(in_oklch,var(--color-idle)_35%,transparent)] text-idle bg-[color-mix(in_oklch,var(--color-idle)_10%,transparent)]",
  danger:
    "border-[color-mix(in_oklch,var(--color-danger)_40%,transparent)] text-danger bg-[color-mix(in_oklch,var(--color-danger)_10%,transparent)]",
};

export function Badge({
  tone = "neutral",
  className,
  children,
}: {
  tone?: Tone;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5",
        "font-mono text-[0.6875rem] uppercase tracking-[0.12em]",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

type DotState = "online" | "idle" | "danger" | "off" | "signal";

const dotColors: Record<DotState, string> = {
  online: "bg-online",
  idle: "bg-idle",
  danger: "bg-danger",
  signal: "bg-signal",
  off: "bg-ink-faint",
};

/** A small status dot. Set `pulse` to mark a live state. */
export function StatusDot({
  state = "off",
  pulse = false,
  className,
}: {
  state?: DotState;
  pulse?: boolean;
  className?: string;
}) {
  // Signal and danger states pulse crimson; everything else pulses green.
  const pulseAnim =
    state === "signal" || state === "danger"
      ? "[animation:armed-pulse_2s_ease-in-out_infinite]"
      : "[animation:signal-pulse_2s_ease-in-out_infinite]";
  return (
    <span
      className={cn(
        "inline-block size-2 shrink-0 rounded-full",
        dotColors[state],
        pulse && pulseAnim,
        className,
      )}
    />
  );
}
