"use client";

import { useState, useTransition } from "react";
import { saveAutomod } from "./actions";
import { isSnowflake } from "@/lib/validation";
import { Panel } from "@/components/ui/panel";
import { Field } from "@/components/ui/field";
import { Input, MonoInput } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import { cn } from "@/components/ui/cn";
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
  const numberError = Object.values(numbers).some((n) => !Number.isInteger(n) || n < 0)
    ? "Every limit must be a whole number, zero or more. Zero disables that filter."
    : null;
  const timeoutError =
    !Number.isInteger(timeout) || timeout < MIN_TIMEOUT_SECS || timeout > MAX_TIMEOUT_SECS
      ? "Between 60 seconds and 28 days."
      : null;
  const blocked = Boolean(logError || numberError || timeoutError);

  function save() {
    setStatus(null);
    startTransition(async () => {
      const res = await saveAutomod(guildId, {
        enabled,
        log_channel_id: logChannel.trim() || null,
        anti_invite: antiInvite,
        anti_link: antiLink,
        punishment,
        timeout_secs: timeout,
        raid_enabled: raidEnabled,
        raid_action: raidAction,
        ...numbers,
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
      <Panel index="automod / core" className="space-y-7 p-6 sm:p-8">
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
          label="Log channel id"
          hint="Optional. Where automod and anti-raid actions are reported."
          error={logError ?? undefined}
        >
          <MonoInput
            value={logChannel}
            onChange={(e) => setLogChannel(e.target.value)}
            placeholder="123456789012345678"
            inputMode="numeric"
          />
        </Field>
      </Panel>

      <Panel index="automod / filters" className="space-y-7 p-6 sm:p-8">
        <div>
          <p className="eyebrow text-signal-deep">Message filters</p>
          <p className="mt-2 text-sm leading-relaxed text-ink-muted">
            Set a numeric limit to zero to turn that filter off entirely.
          </p>
        </div>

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
          error={numberError ?? undefined}
        >
          <Input
            type="number"
            min={0}
            value={mentionLimit}
            onChange={(e) => setMentionLimit(e.target.value)}
          />
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Spam: messages" hint="Messages…">
            <Input
              type="number"
              min={0}
              value={spamMsgs}
              onChange={(e) => setSpamMsgs(e.target.value)}
            />
          </Field>
          <Field label="Spam: window (seconds)" hint="…within this many seconds.">
            <Input
              type="number"
              min={0}
              value={spamSecs}
              onChange={(e) => setSpamSecs(e.target.value)}
            />
          </Field>
        </div>

        <Field label="Punishment" hint="What happens when a filter trips.">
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
      </Panel>

      <Panel index="automod / anti-raid" className="space-y-7 p-6 sm:p-8">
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
          <Field label="Joins" hint="Joins…">
            <Input
              type="number"
              min={0}
              value={raidJoins}
              onChange={(e) => setRaidJoins(e.target.value)}
            />
          </Field>
          <Field label="Window (seconds)" hint="…within this many seconds.">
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
          hint="Flag accounts younger than this when a raid is detected. Zero ignores account age."
        >
          <Input type="number" min={0} value={minAge} onChange={(e) => setMinAge(e.target.value)} />
        </Field>

        <Field label="Raid action" hint="What happens to members caught in a detected raid.">
          <Choices value={raidAction} onChange={setRaidAction} options={RAID_ACTIONS} />
        </Field>
      </Panel>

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

type Choice<T extends string> = { value: T; label: string; hint: string };

/** A radio group rendered as a row of selectable cards. */
function Choices<T extends string>({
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
