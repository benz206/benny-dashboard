"use client";

import { useState, useTransition } from "react";
import { saveLevels, saveRewards } from "./actions";
import { LIMITS, isSnowflake } from "@/lib/validation";
import { Panel } from "@/components/ui/panel";
import { Field } from "@/components/ui/field";
import { Input, MonoInput } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import type { LevelsConfig, Reward } from "@/lib/api-schema-types";

type Status = { ok: boolean; message: string } | null;

export function LevelsForm({
  guildId,
  initial,
  initialRewards,
}: {
  guildId: string;
  initial: LevelsConfig;
  initialRewards: Reward[];
}) {
  const [enabled, setEnabled] = useState(initial.enabled);
  const [announce, setAnnounce] = useState(initial.announce);
  const [channel, setChannel] = useState(initial.levelup_channel_id ?? "");
  const [xpMin, setXpMin] = useState(String(initial.xp_min));
  const [xpMax, setXpMax] = useState(String(initial.xp_max));
  const [cooldown, setCooldown] = useState(String(initial.cooldown_secs));
  const [status, setStatus] = useState<Status>(null);
  const [pending, startTransition] = useTransition();

  const min = Number(xpMin);
  const max = Number(xpMax);
  const cd = Number(cooldown);

  const channelError = channel.trim() && !isSnowflake(channel) ? "Must be a channel id." : null;
  const xpError =
    !Number.isInteger(min) || min < 1 || !Number.isInteger(max) || max < min || max > 1000
      ? "Both must be whole numbers, at least 1, min ≤ max, max ≤ 1000."
      : null;
  const cooldownError =
    !Number.isInteger(cd) || cd < 1 || cd > 3600 ? "Between 1 and 3600 seconds." : null;
  const blocked = Boolean(channelError || xpError || cooldownError);

  function save() {
    setStatus(null);
    startTransition(async () => {
      const res = await saveLevels(guildId, {
        enabled,
        announce,
        levelup_channel_id: channel.trim() || null,
        xp_min: min,
        xp_max: max,
        cooldown_secs: cd,
      });
      setStatus(
        res.ok
          ? { ok: true, message: "Leveling settings saved." }
          : { ok: false, message: res.error },
      );
    });
  }

  return (
    <div className="space-y-6">
      <Panel index="levels / core" className="space-y-7 p-6 sm:p-8">
        <label className="flex items-center justify-between gap-4">
          <span>
            <span className="block text-sm font-semibold text-ink">Leveling</span>
            <span className="mt-0.5 block text-[0.8125rem] text-ink-faint">
              Members earn XP for chatting and level up on a cubic curve.
            </span>
          </span>
          <Switch checked={enabled} onCheckedChange={setEnabled} label="Leveling enabled" />
        </label>

        <div className="rule-fade" />

        <label className="flex items-center justify-between gap-4">
          <span>
            <span className="block text-sm font-semibold text-ink">Announce level-ups</span>
            <span className="mt-0.5 block text-[0.8125rem] text-ink-faint">
              Post a message when someone reaches a new level.
            </span>
          </span>
          <Switch checked={announce} onCheckedChange={setAnnounce} label="Announce level-ups" />
        </label>

        <Field
          label="Level-up channel id"
          hint="Optional. Leave empty to announce in whichever channel the member spoke in."
          error={channelError ?? undefined}
        >
          <MonoInput
            value={channel}
            onChange={(e) => setChannel(e.target.value)}
            placeholder="123456789012345678"
            inputMode="numeric"
          />
        </Field>
      </Panel>

      <Panel index="levels / xp" className="space-y-6 p-6 sm:p-8">
        <div>
          <p className="eyebrow text-signal-deep">XP rate</p>
          <p className="mt-2 text-sm leading-relaxed text-ink-muted">
            Each qualifying message awards a random amount between the two bounds, at most once per
            cooldown window.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Minimum XP" error={xpError ?? undefined}>
            <Input
              type="number"
              min={1}
              max={1000}
              value={xpMin}
              onChange={(e) => setXpMin(e.target.value)}
            />
          </Field>
          <Field label="Maximum XP">
            <Input
              type="number"
              min={1}
              max={1000}
              value={xpMax}
              onChange={(e) => setXpMax(e.target.value)}
            />
          </Field>
        </div>

        <Field
          label="Cooldown (seconds)"
          hint="How long a member must wait before another message earns XP."
          error={cooldownError ?? undefined}
        >
          <Input
            type="number"
            min={1}
            max={3600}
            value={cooldown}
            onChange={(e) => setCooldown(e.target.value)}
          />
        </Field>
      </Panel>

      {status ? <Callout tone={status.ok ? "success" : "danger"}>{status.message}</Callout> : null}

      <div className="flex items-center justify-between gap-4">
        <p className="font-mono text-xs text-ink-faint">{enabled ? "enabled" : "disabled"}</p>
        <Button onClick={save} disabled={pending || blocked}>
          {pending ? "Saving…" : "Save leveling"}
        </Button>
      </div>

      <RewardsEditor guildId={guildId} initial={initialRewards} />
    </div>
  );
}

function RewardsEditor({ guildId, initial }: { guildId: string; initial: Reward[] }) {
  const [rewards, setRewards] = useState(initial);
  const [level, setLevel] = useState("");
  const [roleId, setRoleId] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>(null);
  const [pending, startTransition] = useTransition();

  const atCap = rewards.length >= LIMITS.levelRewards;

  function add() {
    const lvl = Number(level);
    if (!Number.isInteger(lvl) || lvl < 1) return setError("Level must be a whole number ≥ 1.");
    if (!isSnowflake(roleId)) return setError("Enter a valid role id.");
    if (rewards.some((r) => r.level === lvl)) return setError("That level already has a reward.");
    if (atCap) return setError(`At most ${LIMITS.levelRewards} rewards.`);
    setRewards((prev) => [...prev, { level: lvl, role_id: roleId.trim() }].sort((a, b) => a.level - b.level));
    setLevel("");
    setRoleId("");
    setError(null);
    setStatus(null);
  }

  function remove(lvl: number) {
    setRewards((prev) => prev.filter((r) => r.level !== lvl));
    setStatus(null);
  }

  function save() {
    setStatus(null);
    startTransition(async () => {
      const res = await saveRewards(guildId, { rewards });
      if (res.ok) {
        setRewards(res.data.rewards);
        setStatus({ ok: true, message: "Role rewards saved." });
      } else {
        setStatus({ ok: false, message: res.error });
      }
    });
  }

  return (
    <Panel index="levels / rewards" className="space-y-6 p-6 sm:p-8">
      <div>
        <p className="eyebrow text-signal-deep">Role rewards</p>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
          Grant a role when a member reaches a level. One role per level.
        </p>
      </div>

      <Field
        label="Add a reward"
        hint="Right-click a role → Copy ID. benny needs its own role above the reward role to grant it."
        aside={`${rewards.length} / ${LIMITS.levelRewards}`}
        error={error ?? undefined}
      >
        <div className="flex gap-2">
          <Input
            type="number"
            min={1}
            value={level}
            onChange={(e) => {
              setLevel(e.target.value);
              if (error) setError(null);
            }}
            placeholder="Level"
            aria-label="Reward level"
            className="w-24 shrink-0"
          />
          <MonoInput
            value={roleId}
            onChange={(e) => {
              setRoleId(e.target.value);
              if (error) setError(null);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                add();
              }
            }}
            placeholder="123456789012345678"
            inputMode="numeric"
            aria-label="Reward role id"
          />
          <Button
            type="button"
            variant="secondary"
            onClick={add}
            disabled={atCap || !level.trim() || !roleId.trim()}
          >
            Add
          </Button>
        </div>
      </Field>

      {rewards.length === 0 ? (
        <p className="rounded-md border border-dashed border-line px-4 py-6 text-center text-sm text-ink-faint">
          No role rewards. Leveling still tracks XP and ranks.
        </p>
      ) : (
        <ul className="space-y-2">
          {rewards.map((r) => (
            <li
              key={r.level}
              className="flex items-center justify-between rounded-sm border border-line bg-canvas-deep/50 py-2 pl-3 pr-2"
            >
              <span className="flex items-center gap-3">
                <span className="font-mono text-xs tabular-nums text-ink-faint">
                  lvl {r.level}
                </span>
                <code className="font-mono text-sm text-ink">{r.role_id}</code>
              </span>
              <button
                type="button"
                onClick={() => remove(r.level)}
                aria-label={`Remove reward for level ${r.level}`}
                className="grid size-6 place-items-center rounded-xs text-ink-faint transition-colors hover:bg-surface-2 hover:text-danger"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}

      {status ? <Callout tone={status.ok ? "success" : "danger"}>{status.message}</Callout> : null}

      <div className="flex items-center justify-between border-t border-line pt-5">
        <p className="font-mono text-xs text-ink-faint">
          {rewards.length} reward{rewards.length === 1 ? "" : "s"}
        </p>
        <Button onClick={save} disabled={pending}>
          {pending ? "Saving…" : "Save rewards"}
        </Button>
      </div>
    </Panel>
  );
}
