import type { InputHTMLAttributes, TextareaHTMLAttributes } from "react";
import { cn } from "./cn";

const control =
  "w-full rounded-sm border border-line bg-canvas-deep/60 px-3 text-sm text-ink " +
  "shadow-[0_1px_0_oklch(1_0_0/0.02)_inset] transition-colors duration-150 " +
  "placeholder:text-ink-faint hover:border-line-strong " +
  "focus:border-signal/60 focus:outline-none focus:ring-2 focus:ring-signal/25 " +
  "disabled:cursor-not-allowed disabled:opacity-50";

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(control, "h-10", className)} {...props} />;
}

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(control, "min-h-28 resize-y py-2.5 leading-relaxed", className)}
      {...props}
    />
  );
}

/** Monospace variant for ids, prefixes, webhook URLs and other machine values. */
export function MonoInput({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(control, "h-10 font-mono text-[0.8125rem] tracking-tight", className)}
      spellCheck={false}
      autoComplete="off"
      {...props}
    />
  );
}
