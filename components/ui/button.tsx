import type { ButtonHTMLAttributes } from "react";
import { cn } from "./cn";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md";

const base =
  "inline-flex items-center justify-center gap-2 rounded-sm font-semibold whitespace-nowrap " +
  "transition-[background,color,border-color,box-shadow,transform] duration-150 " +
  "disabled:pointer-events-none disabled:opacity-45 active:translate-y-px";

const sizes: Record<Size, string> = {
  sm: "h-8 px-3 text-[0.8125rem]",
  md: "h-10 px-4 text-sm",
};

const variants: Record<Variant, string> = {
  primary:
    "bg-signal text-on-signal shadow-[0_1px_0_oklch(1_0_0/0.25)_inset,0_8px_24px_-12px_var(--color-signal)] " +
    "hover:bg-signal-dim hover:shadow-[0_1px_0_oklch(1_0_0/0.3)_inset,0_10px_30px_-12px_var(--color-signal)]",
  secondary:
    "bg-surface-2 text-ink border border-line hover:border-line-strong hover:bg-overlay",
  ghost: "text-ink-muted hover:text-ink hover:bg-surface-2",
  danger:
    "text-danger border border-[color-mix(in_oklch,var(--color-danger)_45%,transparent)] " +
    "hover:bg-[color-mix(in_oklch,var(--color-danger)_14%,transparent)] hover:text-ink-bright",
};

export function buttonVariants({
  variant = "primary",
  size = "md",
  className,
}: { variant?: Variant; size?: Size; className?: string } = {}): string {
  return cn(base, sizes[size], variants[variant], className);
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

export function Button({ variant, size, className, ...props }: ButtonProps) {
  return <button className={buttonVariants({ variant, size, className })} {...props} />;
}
