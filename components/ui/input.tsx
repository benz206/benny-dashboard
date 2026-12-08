"use client";

import type { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "./cn";
import { useFieldControlId } from "./field";

const control =
  "w-full rounded-md border border-line-strong/70 bg-canvas px-3 text-sm text-ink-bright " +
  "transition-colors duration-150 placeholder:text-ink-faint hover:border-line-strong " +
  "focus:border-signal/70 focus:outline-none focus:ring-3 focus:ring-signal/15 " +
  "disabled:cursor-not-allowed disabled:opacity-50";

export function Input({ className, id, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  const controlId = useFieldControlId(id);
  return <input id={controlId} className={cn(control, "h-9", className)} {...props} />;
}

export function Textarea({ className, id, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const controlId = useFieldControlId(id);
  return (
    <textarea
      id={controlId}
      className={cn(control, "min-h-28 resize-y py-2 leading-relaxed", className)}
      {...props}
    />
  );
}

/** Monospace variant for ids, prefixes, webhook URLs and other machine values. */
export function MonoInput({ className, id, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  const controlId = useFieldControlId(id);
  return (
    <input
      id={controlId}
      className={cn(control, "h-9 font-mono text-[0.8125rem]", className)}
      spellCheck={false}
      autoComplete="off"
      {...props}
    />
  );
}

export function Select({ className, id, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  const controlId = useFieldControlId(id);
  return (
    <span className="relative block w-full min-w-0">
      <select id={controlId} className={cn(control, "h-9 appearance-none pr-8", className)} {...props} />
      <ChevronDown
        aria-hidden
        className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-ink-faint"
      />
    </span>
  );
}
