import type { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import { cn } from "./cn";

const control =
  "w-full rounded-md border border-line-strong/70 bg-canvas px-3 text-sm text-ink-bright " +
  "transition-colors duration-150 placeholder:text-ink-faint hover:border-line-strong " +
  "focus:border-signal/70 focus:outline-none focus:ring-3 focus:ring-signal/15 " +
  "disabled:cursor-not-allowed disabled:opacity-50";

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(control, "h-9", className)} {...props} />;
}

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(control, "min-h-28 resize-y py-2 leading-relaxed", className)}
      {...props}
    />
  );
}

/** Monospace variant for ids, prefixes, webhook URLs and other machine values. */
export function MonoInput({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(control, "h-9 font-mono text-[0.8125rem]", className)}
      spellCheck={false}
      autoComplete="off"
      {...props}
    />
  );
}

export function Select({ className, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        control,
        "h-9 appearance-none bg-[url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' fill='none' stroke='%237f849c' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m5 6.5 3 3 3-3'/%3E%3C/svg%3E\")] bg-[position:right_0.5rem_center] bg-no-repeat pr-8",
        className,
      )}
      {...props}
    />
  );
}
