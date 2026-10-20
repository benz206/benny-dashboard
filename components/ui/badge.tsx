import type { ReactNode } from "react";
import { cn } from "./cn";

type Tone = "neutral" | "signal" | "online" | "idle" | "danger";

const tones: Record<Tone, string> = {
  neutral: "bg-surface-2 text-ink-muted",
  signal: "bg-signal/12 text-signal",
  online: "bg-online/12 text-online",
  idle: "bg-idle/12 text-idle",
  danger: "bg-danger/12 text-danger",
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
        "inline-flex h-5 items-center gap-1.5 rounded-md px-1.5",
        "text-xs font-medium whitespace-nowrap",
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
  // Signal and danger states pulse mauve; everything else pulses green.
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
