"use client";

import { useState, useTransition, type ReactNode } from "react";
import { saveLevels, saveRewards } from "./actions";
import { isSnowflake } from "@/lib/validation";
import { ActionError } from "@/components/dashboard/action-error";
import { Panel } from "@/components/ui/panel";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { ChannelPicker, RoleName, RolePicker } from "@/components/dashboard/directory";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import { AdvancedSection } from "@/components/dashboard/advanced-mode";
import { LEVELS_DEFAULTS, countChanged } from "@/lib/defaults";
import type { LevelsConfig, Reward } from "@/lib/api-schema-types";

type Status = { ok: boolean; message: ReactNode } | null;

export function LevelsForm({
  guildId,
  initial,
  initialRewards,
  rewardLimit,
  rewardMax,
}: {
  guildId: string;
  initial: LevelsConfig;
  initialRewards: Reward[];
  rewardLimit: number;
  rewardMax: number;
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
      <Panel title="General" className="space-y-6 p-6">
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
          label="Level-up channel"
          hint="Optional. Leave empty to announce in whichever channel the member spoke in."
          error={channelError ?? undefined}
        >
          <ChannelPicker
            value={channel}
            onChange={setChannel}
            noneLabel="Same channel as the message"
          />
        </Field>
      </Panel>

      <AdvancedSection
        title="XP rate"
        description="Each qualifying message awards a random amount between the two bounds, at most once per cooldown window."
        customized={countChanged(
          { xp_min: min, xp_max: max, cooldown_secs: cd },
          LEVELS_DEFAULTS,
          ["xp_min", "xp_max", "cooldown_secs"],
        )}
        invalid={(xpError ? 1 : 0) + (cooldownError ? 1 : 0)}
        className="space-y-5 p-6"
      >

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
      </AdvancedSection>

      {status ? <Callout tone={status.ok ? "success" : "danger"}>{status.message}</Callout> : null}

      <div className="flex items-center justify-between gap-4">
        <p className="font-mono text-xs text-ink-faint">{enabled ? "enabled" : "disabled"}</p>
        <Button onClick={save} disabled={pending || blocked}>
          {pending ? "Saving…" : "Save leveling"}
        </Button>
      </div>

      <RewardsEditor guildId={guildId} initial={initialRewards} limit={rewardLimit} max={rewardMax} />
    </div>
  );
}

function RewardsEditor({
  guildId,
  initial,
  limit,
  max,
}: {
  guildId: string;
  initial: Reward[];
  limit: number;
  max: number;
}) {
  const [rewards, setRewards] = useState(initial);
  const [level, setLevel] = useState("");
  const [roleId, setRoleId] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>(null);
  const [pending, startTransition] = useTransition();

  const atCap = rewards.length >= max;

  function add() {
    const lvl = Number(level);
    if (!Number.isInteger(lvl) || lvl < 1) return setError("Level must be a whole number ≥ 1.");
    if (!isSnowflake(roleId)) return setError("Enter a valid role id.");
    if (rewards.some((r) => r.level === lvl)) return setError("That level already has a reward.");
    if (atCap) return setError(`At most ${max} rewards.`);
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
        setStatus({
          ok: false,
          message: <ActionError guildId={guildId} error={res.error} needsPower={res.needsPower} />,
        });
      }
    });
  }

  return (
    <Panel
      title="Role rewards"
      description="Grant a role when a member reaches a level. One role per level."
      className="space-y-5 p-6"
    >

      <Field
        group
        label="Add a reward"
        hint="benny needs its own role above the reward role to grant it."
        aside={`${rewards.length} / ${limit}`}
        error={error ?? undefined}
      >
        <div className="flex gap-2">
          <div className="w-24 shrink-0">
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
            />
          </div>
          <RolePicker
            value={roleId}
            onChange={(v) => {
              setRoleId(v);
              if (error) setError(null);
            }}
            exclude={rewards.map((r) => r.role_id)}
            noneLabel="Select a role"
            aria-label="Reward role"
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
              className="flex items-center justify-between rounded-md border border-line bg-canvas py-2 pl-3 pr-2"
            >
              <span className="flex items-center gap-3">
                <span className="font-mono text-xs tabular-nums text-ink-faint">
                  lvl {r.level}
                </span>
                <span className="text-sm">
                  <RoleName id={r.role_id} />
                </span>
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
