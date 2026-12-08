"use client";

import { useState, useTransition } from "react";
import { saveAutomod } from "./actions";
import { isSnowflake } from "@/lib/validation";
import { Panel } from "@/components/ui/panel";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { ChannelPicker } from "@/components/dashboard/directory";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import { Choices, ConfirmReplace, type Choice } from "@/components/ui/choices";
import { AdvancedSection } from "@/components/dashboard/advanced-mode";
import {
  AUTOMOD_DEFAULTS,
  AUTOMOD_FILTER_KEYS,
  AUTOMOD_PRESETS,
  AUTOMOD_RAID_KEYS,
  automodPresetOf,
  countChanged,
  type AutomodPreset,
  type AutomodRules,
} from "@/lib/defaults";
import type { AutomodConfig } from "@/lib/api-schema-types";

type Status = { ok: boolean; message: string } | null;

type Punishment = AutomodConfig["punishment"];
type RaidAction = AutomodConfig["raid_action"];

/** Mirrors the vocabularies `cogs::automod` accepts. */
const PUNISHMENTS: readonly Choice<Punishment>[] = [
  { value: "delete", label: "Delete", hint: "Remove the message only." },
  { value: "warn", label: "Warn", hint: "Delete and log a warning case." },
  { value: "timeout", label: "Timeout", hint: "Delete and time the member out." },
  { value: "kick", label: "Kick", hint: "Delete and remove the member." },
];

const RAID_ACTIONS: readonly Choice<RaidAction>[] = [
  { value: "alert", label: "Alert", hint: "Post to the log channel only." },
  { value: "kick", label: "Kick", hint: "Remove members caught in the wave." },
];

const CUSTOM_PRESET: Choice<"custom"> = {
  value: "custom",
  label: "Custom",
  hint: "Your own rules. Change them in the sections below.",
};

const ALL_KEYS = [...AUTOMOD_FILTER_KEYS, ...AUTOMOD_RAID_KEYS];

const MIN_TIMEOUT_SECS = 60;
const MAX_TIMEOUT_SECS = 28 * 24 * 60 * 60;

export function AutomodForm({ guildId, initial }: { guildId: string; initial: AutomodConfig }) {
  const [enabled, setEnabled] = useState(initial.enabled);
  const [logChannel, setLogChannel] = useState(initial.log_channel_id ?? "");
  const [antiInvite, setAntiInvite] = useState(initial.anti_invite);
  const [antiLink, setAntiLink] = useState(initial.anti_link);
  const [mentionLimit, setMentionLimit] = useState(String(initial.mention_limit));
  const [spamMsgs, setSpamMsgs] = useState(String(initial.spam_msgs));
  const [spamSecs, setSpamSecs] = useState(String(initial.spam_secs));
  const [punishment, setPunishment] = useState<Punishment>(initial.punishment);
  const [timeoutSecs, setTimeoutSecs] = useState(String(initial.timeout_secs));
  const [raidEnabled, setRaidEnabled] = useState(initial.raid_enabled);
  const [raidJoins, setRaidJoins] = useState(String(initial.raid_joins));
  const [raidSecs, setRaidSecs] = useState(String(initial.raid_secs));
  const [minAge, setMinAge] = useState(String(initial.min_account_age_days));
  const [raidAction, setRaidAction] = useState<RaidAction>(initial.raid_action);
  const [confirming, setConfirming] = useState<(typeof AUTOMOD_PRESETS)[number] | null>(null);
  const [status, setStatus] = useState<Status>(null);
  const [pending, startTransition] = useTransition();

  const numbers = {
    mention_limit: Number(mentionLimit),
    spam_msgs: Number(spamMsgs),
    spam_secs: Number(spamSecs),
    raid_joins: Number(raidJoins),
    raid_secs: Number(raidSecs),
    min_account_age_days: Number(minAge),
  };
  const timeout = Number(timeoutSecs);

  const logError = logChannel.trim() && !isSnowflake(logChannel) ? "Must be a channel id." : null;
  const timeoutError =
    !Number.isInteger(timeout) || timeout < MIN_TIMEOUT_SECS || timeout > MAX_TIMEOUT_SECS
      ? "Between 60 seconds and 28 days."
      : null;
  const blocked = Boolean(logError || timeoutError || Object.values(numbers).some(isBadLimit));
  const filtersInvalid =
    [numbers.mention_limit, numbers.spam_msgs, numbers.spam_secs].filter(isBadLimit).length +
    (timeoutError ? 1 : 0);
  const raidInvalid = [numbers.raid_joins, numbers.raid_secs, numbers.min_account_age_days].filter(
    isBadLimit,
  ).length;

  const rules: AutomodRules = {
    anti_invite: antiInvite,
    anti_link: antiLink,
    punishment,
    timeout_secs: timeout,
    raid_enabled: raidEnabled,
    raid_action: raidAction,
    ...numbers,
  };
  const preset = automodPresetOf(rules);
  const baseline = preset?.rules ?? AUTOMOD_DEFAULTS;
  const presetOptions: Choice<AutomodPreset | "custom">[] = preset
    ? AUTOMOD_PRESETS
    : [...AUTOMOD_PRESETS, CUSTOM_PRESET];

  function applyRules(next: AutomodRules) {
    setAntiInvite(next.anti_invite);
    setAntiLink(next.anti_link);
    setMentionLimit(String(next.mention_limit));
    setSpamMsgs(String(next.spam_msgs));
    setSpamSecs(String(next.spam_secs));
    setPunishment(next.punishment);
    setTimeoutSecs(String(next.timeout_secs));
    setRaidEnabled(next.raid_enabled);
    setRaidJoins(String(next.raid_joins));
    setRaidSecs(String(next.raid_secs));
    setMinAge(String(next.min_account_age_days));
    setRaidAction(next.raid_action);
    setConfirming(null);
  }

  function pickPreset(value: AutomodPreset | "custom") {
    const target = AUTOMOD_PRESETS.find((p) => p.value === value);
    if (!target) return;
    if (preset) applyRules(target.rules);
    else setConfirming(target);
  }

  function save() {
    setStatus(null);
    startTransition(async () => {
      const res = await saveAutomod(guildId, {
        enabled,
        log_channel_id: logChannel.trim() || null,
        ...rules,
      });
      if (res.ok) {
        setStatus({ ok: true, message: "Automod settings saved." });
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
            <span className="block text-sm font-semibold text-ink">Automod</span>
            <span className="mt-0.5 block text-[0.8125rem] text-ink-faint">
              Filter messages as they arrive and act on the ones that break a rule.
            </span>
          </span>
          <Switch checked={enabled} onCheckedChange={setEnabled} label="Automod enabled" />
        </label>

        <div className="rule-fade" />

        <Field
          label="Log channel"
          hint="Optional. Where automod and anti-raid actions are reported."
          error={logError ?? undefined}
        >
          <ChannelPicker
            value={logChannel}
            onChange={setLogChannel}
          />
        </Field>

        <Field group label="Preset" hint="A starting point for every filter and anti-raid setting.">
          <Choices value={preset?.value ?? "custom"} onChange={pickPreset} options={presetOptions} />
        </Field>

        {confirming ? (
          <ConfirmReplace
            count={countChanged(rules, confirming.rules, ALL_KEYS)}
            label={confirming.label}
            onConfirm={() => applyRules(confirming.rules)}
            onCancel={() => setConfirming(null)}
          />
        ) : null}
      </Panel>

      <AdvancedSection
        title="Message filters"
        description="Set a numeric limit to zero to turn that filter off entirely."
        customized={countChanged(rules, baseline, AUTOMOD_FILTER_KEYS)}
        invalid={filtersInvalid}
        className="space-y-6 p-6"
      >

        <label className="flex items-center justify-between gap-4">
          <span className="text-sm font-semibold text-ink">Block Discord invites</span>
          <Switch checked={antiInvite} onCheckedChange={setAntiInvite} label="Block invites" />
        </label>

        <label className="flex items-center justify-between gap-4">
          <span className="text-sm font-semibold text-ink">Block all links</span>
          <Switch checked={antiLink} onCheckedChange={setAntiLink} label="Block links" />
        </label>

        <Field
          label="Mention limit"
          hint="Mentions in a single message before it trips the filter."
          error={limitError(numbers.mention_limit)}
        >
          <Input
            type="number"
            min={0}
            value={mentionLimit}
            onChange={(e) => setMentionLimit(e.target.value)}
          />
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Spam: messages" hint="Messages…" error={limitError(numbers.spam_msgs)}>
            <Input
              type="number"
              min={0}
              value={spamMsgs}
              onChange={(e) => setSpamMsgs(e.target.value)}
            />
          </Field>
          <Field
            label="Spam: window (seconds)"
            hint="…within this many seconds."
            error={limitError(numbers.spam_secs)}
          >
            <Input
              type="number"
              min={0}
              value={spamSecs}
              onChange={(e) => setSpamSecs(e.target.value)}
            />
          </Field>
        </div>

        <Field group label="Punishment" hint="What happens when a filter trips.">
          <Choices value={punishment} onChange={setPunishment} options={PUNISHMENTS} />
        </Field>

        <Field
          label="Timeout length (seconds)"
          hint="Used when the punishment is a timeout. 60 seconds to 28 days."
          error={timeoutError ?? undefined}
        >
          <Input
            type="number"
            min={MIN_TIMEOUT_SECS}
            max={MAX_TIMEOUT_SECS}
            value={timeoutSecs}
            onChange={(e) => setTimeoutSecs(e.target.value)}
            disabled={punishment !== "timeout"}
          />
        </Field>
      </AdvancedSection>

      <AdvancedSection
        title="Anti-raid"
        customized={countChanged(rules, baseline, AUTOMOD_RAID_KEYS)}
        invalid={raidInvalid}
        className="space-y-6 p-6"
      >
        <label className="flex items-center justify-between gap-4">
          <span>
            <span className="block text-sm font-semibold text-ink">Anti-raid</span>
            <span className="mt-0.5 block text-[0.8125rem] text-ink-faint">
              Watch the join rate and react when a wave arrives at once.
            </span>
          </span>
          <Switch checked={raidEnabled} onCheckedChange={setRaidEnabled} label="Anti-raid enabled" />
        </label>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Joins" hint="Joins…" error={limitError(numbers.raid_joins)}>
            <Input
              type="number"
              min={0}
              value={raidJoins}
              onChange={(e) => setRaidJoins(e.target.value)}
            />
          </Field>
          <Field
            label="Window (seconds)"
            hint="…within this many seconds."
            error={limitError(numbers.raid_secs)}
          >
            <Input
              type="number"
              min={0}
              value={raidSecs}
              onChange={(e) => setRaidSecs(e.target.value)}
            />
          </Field>
        </div>

        <Field
          label="Minimum account age (days)"
          hint="Checked on every join while anti-raid is on. Younger accounts get the raid action. Zero ignores account age."
          error={limitError(numbers.min_account_age_days)}
        >
          <Input type="number" min={0} value={minAge} onChange={(e) => setMinAge(e.target.value)} />
        </Field>

        <Field group label="Raid action" hint="What happens to members caught in a detected raid.">
          <Choices value={raidAction} onChange={setRaidAction} options={RAID_ACTIONS} />
        </Field>
      </AdvancedSection>

      {status ? <Callout tone={status.ok ? "success" : "danger"}>{status.message}</Callout> : null}

      <div className="flex items-center justify-between gap-4">
        <p className="font-mono text-xs text-ink-faint">
          {enabled ? `on · ${punishment}` : "disabled"}
          {raidEnabled ? ` · raid ${raidAction}` : ""}
        </p>
        <Button onClick={save} disabled={pending || blocked}>
          {pending ? "Saving…" : "Save automod"}
        </Button>
      </div>
    </div>
  );
}

function isBadLimit(n: number) {
  return !Number.isInteger(n) || n < 0;
}

function limitError(n: number) {
  return isBadLimit(n) ? "A whole number, zero or more." : undefined;
}
