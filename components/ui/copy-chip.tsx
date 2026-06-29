"use client";

import { useState } from "react";
import { cn } from "./cn";

/** A monospace value chip that copies to the clipboard on click (for ids etc). */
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
      /* clipboard unavailable — no-op */
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      title="Copy to clipboard"
      className={cn(
        "group inline-flex items-center gap-1.5 rounded-sm border border-line bg-canvas-deep/50 px-2 py-1",
        "font-mono text-[0.75rem] text-ink-muted transition-colors hover:border-line-strong hover:text-ink",
        className,
      )}
    >
      <span className="tabular-nums">{label ?? value}</span>
      <span
        className={cn(
          "text-[0.625rem] uppercase tracking-wider transition-colors",
          copied ? "text-online" : "text-ink-faint group-hover:text-signal-deep",
        )}
      >
        {copied ? "copied" : "copy"}
      </span>
    </button>
  );
}
