import { plural } from "@/lib/format";
import { Button } from "./button";
import { cn } from "./cn";

export type Choice<T extends string> = { value: T; label: string; hint: string };

/** A radio group rendered as a row of selectable cards. */
export function Choices<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (next: T) => void;
  options: readonly Choice<T>[];
}) {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={cn(
              "rounded-sm border px-3 py-2.5 text-left transition-colors",
              active
                ? "border-signal/50 signal-wash text-ink-bright"
                : "border-line text-ink-muted hover:border-line-strong hover:bg-surface-2",
            )}
          >
            <span className="block text-sm font-semibold">{option.label}</span>
            <span className="mt-0.5 block text-[0.75rem] text-ink-faint">{option.hint}</span>
          </button>
        );
      })}
    </div>
  );
}

export function ConfirmReplace({
  count,
  label,
  onConfirm,
  onCancel,
}: {
  count: number;
  label: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-line px-3 py-2.5">
      <span className="text-sm text-ink">
        Replaces {plural(count, "custom setting")} with the {label} preset.
      </span>
      <span className="flex gap-2">
        <Button size="sm" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button size="sm" onClick={onConfirm}>
          Replace
        </Button>
      </span>
    </div>
  );
}
