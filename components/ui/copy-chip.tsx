"use client";

import { useState } from "react";
import { cn } from "./cn";

/** A monospace value that copies itself to the clipboard on click. */
export function CopyChip({
  value,
  label,
  className,
}: {
  value: string;
  label?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    } catch {
      /* clipboard unavailable, nothing to do */
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      title="Copy to clipboard"
      className={cn(
        "group inline-flex h-6 items-center gap-1.5 rounded-md bg-surface-2/60 px-1.5",
        "font-mono text-xs text-ink-muted transition-colors hover:bg-surface-2 hover:text-ink-bright",
        className,
      )}
    >
      <span className="tabular-nums">{label ?? value}</span>
      <span
        className={cn(
          "font-sans text-[0.6875rem] transition-colors",
          copied ? "text-online" : "text-ink-faint group-hover:text-signal",
        )}
      >
        {copied ? "copied" : "copy"}
      </span>
    </button>
  );
}
