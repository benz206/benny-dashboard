import type { ButtonHTMLAttributes } from "react";
import { cn } from "./cn";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md";

const base =
  "group/btn inline-flex items-center justify-center gap-2 rounded-[0.625rem] font-semibold whitespace-nowrap " +
  "transition-[background,color,border-color,box-shadow,transform] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] " +
  "disabled:pointer-events-none disabled:opacity-45 active:translate-y-px";

const sizes: Record<Size, string> = {
  sm: "h-8 px-3.5 text-[0.8125rem]",
  md: "h-11 px-5 text-sm",
};

const variants: Record<Variant, string> = {
  primary:
    "text-on-signal border border-[color-mix(in_oklch,var(--color-signal)_60%,black)] " +
    "bg-[linear-gradient(180deg,var(--color-signal-dim),var(--color-signal))] " +
    "shadow-[0_1px_0_oklch(1_0_0/0.35)_inset,0_1px_2px_oklch(0_0_0/0.4),0_10px_30px_-12px_var(--color-signal)] " +
    "hover:-translate-y-px hover:brightness-110 " +
    "hover:shadow-[0_1px_0_oklch(1_0_0/0.4)_inset,0_2px_4px_oklch(0_0_0/0.4),0_16px_40px_-12px_var(--color-signal)]",
  secondary:
    "text-ink border border-line bg-[color-mix(in_oklch,var(--color-surface-2)_70%,transparent)] backdrop-blur-sm " +
    "hover:-translate-y-px hover:border-line-strong hover:bg-overlay hover:text-ink-bright",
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
