"use client";

import { createContext, useContext, useOptimistic, useState, useTransition, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { setAdvancedMode } from "@/app/actions/preferences";
import { plural } from "@/lib/format";
import { Panel } from "@/components/ui/panel";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/components/ui/cn";

type AdvancedMode = { advanced: boolean; setAdvanced: (on: boolean) => void };

const AdvancedModeContext = createContext<AdvancedMode | null>(null);

export function AdvancedModeProvider({ advanced, children }: { advanced: boolean; children: ReactNode }) {
  const [optimistic, setOptimistic] = useOptimistic(advanced);
  const [, startTransition] = useTransition();

  function setAdvanced(on: boolean) {
    startTransition(async () => {
      setOptimistic(on);
      await setAdvancedMode(on);
    });
  }

  return (
    <AdvancedModeContext value={{ advanced: optimistic, setAdvanced }}>{children}</AdvancedModeContext>
  );
}

export function useAdvancedMode(): AdvancedMode {
  const mode = useContext(AdvancedModeContext);
  if (!mode) throw new Error("useAdvancedMode must be used inside AdvancedModeProvider.");
  return mode;
}

export function AdvancedModeSwitch() {
  const { advanced, setAdvanced } = useAdvancedMode();
  return (
    <label className="flex items-center justify-between gap-3 rounded-md px-2 py-1.5 text-[0.8125rem] text-ink hover:bg-surface-2">
      <span>
        <span className="block text-ink-bright">Advanced mode</span>
        <span className="block text-[0.6875rem] text-ink-faint">Show fine-grained settings</span>
      </span>
      <Switch checked={advanced} onCheckedChange={setAdvanced} label="Advanced mode" />
    </label>
  );
}

export function AdvancedSection({
  title,
  description,
  customized,
  invalid = 0,
  bare = false,
  className,
  children,
}: {
  title: string;
  description?: ReactNode;
  customized: number;
  invalid?: number;
  bare?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const { advanced } = useAdvancedMode();
  const [open, setOpen] = useState(false);

  if (advanced) {
    if (bare) return children;
    return (
      <Panel title={title} description={description} className={className}>
        {children}
      </Panel>
    );
  }

  let summary = "Advanced";
  if (invalid > 0) summary = `Fix ${plural(invalid, "advanced setting")}`;
  else if (customized > 0) summary = `Advanced · ${customized} customized`;

  return (
    <div className={bare ? cn("rounded-md border border-line p-4", open && "space-y-5") : cn("panel", className)}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-start justify-between gap-4 text-left"
      >
        <span className="space-y-1">
          <span className="block text-sm font-semibold text-ink-bright">{title}</span>
          {description ? (
            <span className="block text-[0.8125rem] leading-relaxed text-ink-muted">{description}</span>
          ) : null}
        </span>
        <span
          className={cn(
            "flex shrink-0 items-center gap-1.5 text-[0.8125rem] whitespace-nowrap",
            invalid > 0 ? "text-danger" : "text-ink-faint",
          )}
        >
          {summary} · {open ? "Hide" : "Show"}
          <ChevronDown className={cn("size-3.5 transition-transform", open && "rotate-180")} aria-hidden />
        </span>
      </button>
      {open ? children : null}
    </div>
  );
}
