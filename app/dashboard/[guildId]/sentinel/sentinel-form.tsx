"use client";

import { useState, useTransition } from "react";
import { saveSentinel } from "./actions";
import { isSnowflake } from "@/lib/validation";
import { Panel } from "@/components/ui/panel";
import { Field } from "@/components/ui/field";
import { ChannelPicker } from "@/components/dashboard/directory";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import { cn } from "@/components/ui/cn";
import { Choices, ConfirmReplace, type Choice } from "@/components/ui/choices";
import { AdvancedSection } from "@/components/dashboard/advanced-mode";
import { SENTINEL_DEFAULT_THRESHOLD, countChanged, uniformThresholds } from "@/lib/defaults";
import type { SentinelConfig, Thresholds } from "@/lib/api-schema-types";

type Status = { ok: boolean; message: string } | null;

const THRESHOLD_LABELS: { key: keyof Thresholds; label: string }[] = [
  { key: "toxicity", label: "Toxicity" },
  { key: "severe_toxicity", label: "Severe toxicity" },
  { key: "obscene", label: "Obscene" },
  { key: "threat", label: "Threat" },
  { key: "insult", label: "Insult" },
  { key: "identity_attack", label: "Identity attack" },
  { key: "sexual_explicit", label: "Sexual explicit" },
];

const THRESHOLD_KEYS = THRESHOLD_LABELS.map(({ key }) => key);

type Sensitivity = "lenient" | "balanced" | "strict";

const SENSITIVITIES: (Choice<Sensitivity> & { threshold: number })[] = [
  { value: "lenient", label: "Lenient", hint: "Only flag clearly hostile messages.", threshold: 0.95 },
  { value: "balanced", label: "Balanced", hint: "The default. Flags most abuse.", threshold: SENTINEL_DEFAULT_THRESHOLD },
  { value: "strict", label: "Strict", hint: "Flag borderline messages too.", threshold: 0.7 },
];

const CUSTOM_SENSITIVITY: Choice<"custom"> = {
  value: "custom",
  label: "Custom",
  hint: "Per-category thresholds. Change them below.",
};

export function SentinelForm({
  guildId,
  initial,
}: {
  guildId: string;
  initial: SentinelConfig;
}) {
  const [enabled, setEnabled] = useState(initial.enabled);
  const [deleteFlagged, setDeleteFlagged] = useState(initial.delete_flagged);
  const [logChannel, setLogChannel] = useState(initial.log_channel_id ?? "");
  const [thresholds, setThresholds] = useState<Thresholds>(initial.thresholds);
  const [decancerEnabled, setDecancerEnabled] = useState(initial.decancer.enabled);
  const [decancerLog, setDecancerLog] = useState(initial.decancer.log_channel_id ?? "");
  const [confirming, setConfirming] = useState<(typeof SENSITIVITIES)[number] | null>(null);
  const [status, setStatus] = useState<Status>(null);
  const [pending, startTransition] = useTransition();

  const logError = logChannel.trim() && !isSnowflake(logChannel) ? "Must be a channel id." : null;
  const decancerLogError =
    decancerLog.trim() && !isSnowflake(decancerLog) ? "Must be a channel id." : null;
  const blocked = Boolean(logError || decancerLogError);

  const sensitivity = SENSITIVITIES.find(
    (s) => countChanged(thresholds, uniformThresholds(s.threshold), THRESHOLD_KEYS) === 0,
  );
  const baseline = uniformThresholds(sensitivity?.threshold ?? SENTINEL_DEFAULT_THRESHOLD);
  const sensitivityOptions: Choice<Sensitivity | "custom">[] = sensitivity
    ? SENSITIVITIES
    : [...SENSITIVITIES, CUSTOM_SENSITIVITY];

  function applySensitivity(threshold: number) {
    setThresholds(uniformThresholds(threshold));
    setConfirming(null);
  }

  function pickSensitivity(value: Sensitivity | "custom") {
    const target = SENSITIVITIES.find((s) => s.value === value);
    if (!target) return;
    if (sensitivity) applySensitivity(target.threshold);
    else setConfirming(target);
  }

  function setThreshold(key: keyof Thresholds, value: number) {
    setThresholds((prev) => ({ ...prev, [key]: value }));
  }

  function save() {
    setStatus(null);
    startTransition(async () => {
      const res = await saveSentinel(guildId, {
        enabled,
        delete_flagged: deleteFlagged,
        log_channel_id: logChannel.trim() || null,
        thresholds,
        decancer: {
          enabled: decancerEnabled,
          log_channel_id: decancerLog.trim() || null,
        },
      });
      if (res.ok) {
        setStatus({ ok: true, message: "Sentinel settings saved." });
      } else {
        setStatus({ ok: false, message: res.error });
      }
    });
  }

  return (
    <div className="space-y-6">
      <Panel title="General" className="space-y-6 p-6">
        <label className="flex items-center justify-between gap-4">
          <span>
            <span className="block text-sm font-semibold text-ink">Sentinel filter</span>
            <span className="mt-0.5 block text-[0.8125rem] text-ink-faint">
              Score incoming messages for toxicity and act on the ones that cross a line.
            </span>
          </span>
          <Switch checked={enabled} onCheckedChange={setEnabled} label="Enabled" />
        </label>

        <div className="rule-fade" />

        <label className="flex items-center justify-between gap-4">
          <span>
            <span className="block text-sm font-semibold text-ink">Delete flagged messages</span>
            <span className="mt-0.5 block text-[0.8125rem] text-ink-faint">
              Remove a message automatically when it exceeds a threshold.
            </span>
          </span>
          <Switch checked={deleteFlagged} onCheckedChange={setDeleteFlagged} label="Delete flagged" />
        </label>

        <Field
          label="Log channel"
          hint="Optional. Where flagged messages are reported."
          error={logError ?? undefined}
        >
          <ChannelPicker
            value={logChannel}
            onChange={setLogChannel}
          />
        </Field>

        <Field group label="Sensitivity" hint="How readily a message is flagged.">
          <Choices
            value={sensitivity?.value ?? "custom"}
            onChange={pickSensitivity}
            options={sensitivityOptions}
          />
        </Field>

        {confirming ? (
          <ConfirmReplace
            count={countChanged(thresholds, uniformThresholds(confirming.threshold), THRESHOLD_KEYS)}
            label={confirming.label}
            onConfirm={() => applySensitivity(confirming.threshold)}
            onCancel={() => setConfirming(null)}
          />
        ) : null}
      </Panel>

      <AdvancedSection
        title="Detection thresholds"
        description="A message is flagged when any category scores at or above its threshold. Lower is stricter; 1.00 effectively disables a category."
        customized={countChanged(thresholds, baseline, THRESHOLD_KEYS)}
        className="space-y-5 p-6"
      >
        <div className="space-y-5">
          {THRESHOLD_LABELS.map(({ key, label }) => (
            <ThresholdSlider
              key={key}
              label={label}
              value={thresholds[key]}
              onChange={(v) => setThreshold(key, v)}
            />
          ))}
        </div>
      </AdvancedSection>

      <Panel title="Decancer" className="space-y-6 p-6">
        <label className="flex items-center justify-between gap-4">
          <span>
            <span className="block text-sm font-semibold text-ink">Decancer</span>
            <span className="mt-0.5 block text-[0.8125rem] text-ink-faint">
              Normalise zalgo and look-alike characters in display names.
            </span>
          </span>
          <Switch
            checked={decancerEnabled}
            onCheckedChange={setDecancerEnabled}
            label="Decancer enabled"
          />
        </label>

        <AdvancedSection
          bare
          title="Decancer log channel"
          customized={decancerLog.trim() ? 1 : 0}
          invalid={decancerLogError ? 1 : 0}
        >
          <Field
            label="Decancer log channel"
            hint="Optional. Where decancer renames are reported."
            error={decancerLogError ?? undefined}
          >
            <ChannelPicker
              value={decancerLog}
              onChange={setDecancerLog}
            />
          </Field>
        </AdvancedSection>
      </Panel>

      {status ? (
        <Callout tone={status.ok ? "success" : "danger"}>{status.message}</Callout>
      ) : null}

      <div className="flex items-center justify-between gap-4">
        <p className="font-mono text-xs text-ink-faint">
          {enabled ? "enabled" : "disabled"}
        </p>
        <Button onClick={save} disabled={pending || blocked}>
          {pending ? "Saving…" : "Save sentinel"}
        </Button>
      </div>
    </div>
  );
}

function ThresholdSlider({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
}) {
  const pct = Math.round(value * 100);
  const strict = value <= 0.35;
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-sm text-ink">{label}</label>
        <span
          className={cn(
            "font-mono text-xs tabular-nums",
            strict ? "text-danger" : "text-ink-muted",
          )}
        >
          {value.toFixed(2)}
        </span>
      </div>
      <input
        type="range"
        min={0}
        max={1}
        step={0.01}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-label={`${label} threshold (${pct}%)`}
        className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-surface-2 accent-signal outline-none"
      />
    </div>
  );
}
