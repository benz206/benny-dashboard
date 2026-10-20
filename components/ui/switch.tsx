"use client";

import { cn } from "./cn";

/** Accessible on/off toggle. Controlled: the parent owns `checked`. */
export function Switch({
  checked,
  onCheckedChange,
  disabled,
  id,
  label,
}: {
  checked: boolean;
  onCheckedChange: (next: boolean) => void;
  disabled?: boolean;
  id?: string;
  label?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      id={id}
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        "group relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors duration-200",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/40 focus-visible:ring-offset-2 focus-visible:ring-offset-canvas",
        "disabled:cursor-not-allowed disabled:opacity-50",
        checked
          ? "bg-signal"
          : "bg-overlay",
      )}
    >
      <span
        className={cn(
          "pointer-events-none ml-0.5 inline-block size-4 rounded-full transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]",
          checked
            ? "translate-x-4 bg-on-signal"
            : "translate-x-0 bg-ink-bright",
        )}
      />
    </button>
  );
}
