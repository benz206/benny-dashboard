"use client";

import { useState, useTransition } from "react";
import { saveWarnPolicy } from "./actions";
import { Panel } from "@/components/ui/panel";
import { Field } from "@/components/ui/field";
import { Input, Select } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import { AdvancedSection, useAdvancedMode } from "@/components/dashboard/advanced-mode";
import { WARN_ESCALATION_PRESET, countChanged } from "@/lib/defaults";
import { plural } from "@/lib/format";
import type { WarnPolicy } from "@/lib/api-schema-types";

type Status = { ok: boolean; message: string } | null;

const MAX_THRESHOLD = 50;
const MAX_TIMEOUT_MINUTES = 28 * 24 * 60;

function describePolicy(count: number, action: WarnPolicy["action"], minutes: number): string {
  const after = `after ${plural(count, "warning")}`;
  if (action === "kick") return `Kick ${after}`;
  if (action === "ban") return `Ban ${after}`;
  const length = minutes % 60 === 0 ? plural(minutes / 60, "hour") : plural(minutes, "minute");
  return `Time out for ${length} ${after}`;
}

export function WarnPolicyForm({ guildId, initial }: { guildId: string; initial: WarnPolicy }) {
  const { advanced } = useAdvancedMode();
  const [enabled, setEnabled] = useState(initial.threshold > 0);
  const [threshold, setThreshold] = useState(String(initial.threshold || 3));
  const [action, setAction] = useState<WarnPolicy["action"]>(initial.action);
  const [minutes, setMinutes] = useState(String(Math.max(1, Math.round(initial.timeout_secs / 60))));
  const [status, setStatus] = useState<Status>(null);
  const [pending, startTransition] = useTransition();

  const count = Number(threshold);
  const mins = Number(minutes);
  const thresholdError =
    enabled && (!Number.isInteger(count) || count < 1 || count > MAX_THRESHOLD)
      ? `Between 1 and ${MAX_THRESHOLD}.`
      : null;
  const minutesError =
    action === "timeout" && (!Number.isInteger(mins) || mins < 1 || mins > MAX_TIMEOUT_MINUTES)
      ? "Between 1 minute and 28 days."
      : null;
  const policy: WarnPolicy = { threshold: count, action, timeout_secs: mins * 60 };
  const describable = !advanced && Number.isInteger(count) && count >= 1 && !minutesError;
  let switchLabel = "Escalate on warns";
  if (describable) {
    const summary = describePolicy(count, action, mins);
    switchLabel = enabled ? summary : `Off · ${summary}`;
  }

  function save() {
    setStatus(null);
    startTransition(async () => {
      const res = await saveWarnPolicy(guildId, {
        threshold: enabled ? count : 0,
        action,
        timeout_secs: Math.min(mins, MAX_TIMEOUT_MINUTES) * 60,
      });
      setStatus(
        res.ok
          ? { ok: true, message: "Warn policy saved." }
          : { ok: false, message: res.error },
      );
    });
  }

  return (
    <Panel
      title="Warn escalation"
      description="Punish a member automatically once their active warns reach a threshold."
      className="space-y-5 p-6"
    >
      <label className="flex items-center justify-between gap-4">
        <span className="text-sm font-medium text-ink-bright">{switchLabel}</span>
        <Switch checked={enabled} onCheckedChange={setEnabled} label={switchLabel} />
      </label>

      <AdvancedSection
        bare
        title="Escalation details"
        customized={countChanged(policy, WARN_ESCALATION_PRESET, ["threshold", "action", "timeout_secs"])}
        invalid={(thresholdError ? 1 : 0) + (enabled && minutesError ? 1 : 0)}
      >
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="After" aside="warns" error={thresholdError ?? undefined}>
            <Input
              type="number"
              min={1}
              max={MAX_THRESHOLD}
              value={threshold}
              disabled={!enabled}
              onChange={(e) => setThreshold(e.target.value)}
            />
          </Field>
          <Field label="Action">
            <Select
              value={action}
              disabled={!enabled}
              onChange={(e) => setAction(e.target.value as WarnPolicy["action"])}
            >
              <option value="timeout">Timeout</option>
              <option value="kick">Kick</option>
              <option value="ban">Ban</option>
            </Select>
          </Field>
          <Field label="Timeout" aside="minutes" error={enabled ? (minutesError ?? undefined) : undefined}>
            <Input
              type="number"
              min={1}
              max={MAX_TIMEOUT_MINUTES}
              value={minutes}
              disabled={!enabled || action !== "timeout"}
              onChange={(e) => setMinutes(e.target.value)}
            />
          </Field>
        </div>
      </AdvancedSection>

      {status ? (
        <Callout tone={status.ok ? "success" : "danger"}>{status.message}</Callout>
      ) : null}

      <div className="flex justify-end">
        <Button onClick={save} disabled={pending || Boolean(thresholdError || (enabled && minutesError))}>
          {pending ? "Saving…" : "Save policy"}
        </Button>
      </div>
    </Panel>
  );
}
