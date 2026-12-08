"use client";

import { useState, useTransition } from "react";
import { startGiveaway } from "./actions";
import { Panel } from "@/components/ui/panel";
import { Field } from "@/components/ui/field";
import { Input, Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import { Choices, type Choice } from "@/components/ui/choices";
import { ChannelPicker } from "@/components/dashboard/directory";
import { useAdvancedMode } from "@/components/dashboard/advanced-mode";

type Status = { ok: boolean; message: string } | null;

type Duration = "1h" | "1d" | "1w" | "custom";

const PRESET_SECS: Record<Exclude<Duration, "custom">, number> = {
  "1h": 3600,
  "1d": 86400,
  "1w": 604800,
};

const PRESETS: Choice<Duration>[] = [
  { value: "1h", label: "1 hour", hint: "Ends in an hour" },
  { value: "1d", label: "1 day", hint: "Ends this time tomorrow" },
  { value: "1w", label: "1 week", hint: "Ends in seven days" },
];

const CUSTOM: Choice<Duration> = { value: "custom", label: "Custom", hint: "Any length" };

const UNIT_SECS = { minutes: 60, hours: 3600, days: 86400 } as const;
type Unit = keyof typeof UNIT_SECS;

const MAX_PRIZE = 200;
const MAX_WINNERS = 20;

export function StartGiveawayForm({ guildId }: { guildId: string }) {
  const { advanced } = useAdvancedMode();
  const [channel, setChannel] = useState("");
  const [prize, setPrize] = useState("");
  const [winners, setWinners] = useState("1");
  const [duration, setDuration] = useState<Duration>("1d");
  const [amount, setAmount] = useState("30");
  const [unit, setUnit] = useState<Unit>("minutes");
  const [status, setStatus] = useState<Status>(null);
  const [pending, startTransition] = useTransition();

  const active: Duration = duration === "custom" && !advanced ? "1d" : duration;
  const custom = active === "custom";
  const customAmount = Number(amount);
  const durationSecs = active === "custom" ? customAmount * UNIT_SECS[unit] : PRESET_SECS[active];
  const winnerCount = Number(winners);

  const prizeError = prize.trim().length > MAX_PRIZE ? `At most ${MAX_PRIZE} characters.` : null;
  const winnersError =
    Number.isInteger(winnerCount) && winnerCount >= 1 && winnerCount <= MAX_WINNERS
      ? null
      : `A whole number from 1 to ${MAX_WINNERS}.`;
  const durationError =
    custom && !(Number.isInteger(customAmount) && customAmount >= 1)
      ? "A whole number, at least 1."
      : null;
  const blocked = Boolean(!channel || !prize.trim() || prizeError || winnersError || durationError);

  function start() {
    setStatus(null);
    startTransition(async () => {
      const res = await startGiveaway(guildId, {
        channel_id: channel,
        prize: prize.trim(),
        duration_secs: durationSecs,
        winners: winnerCount,
      });
      if (!res.ok) return setStatus({ ok: false, message: res.error });
      setPrize("");
      setStatus({ ok: true, message: "Giveaway started." });
    });
  }

  return (
    <Panel title="Start a giveaway" className="max-w-2xl space-y-5 p-6">
      <Field label="Channel" hint="Where the giveaway and its Enter button are posted.">
        <ChannelPicker value={channel} onChange={setChannel} noneLabel="Select a channel" />
      </Field>

      <Field
        label="Prize"
        aside={`${prize.trim().length} / ${MAX_PRIZE}`}
        error={prizeError ?? undefined}
      >
        <Input value={prize} onChange={(e) => setPrize(e.target.value)} placeholder="Discord Nitro" />
      </Field>

      <Field group label="Duration">
        <Choices
          value={active}
          onChange={setDuration}
          options={advanced ? [...PRESETS, CUSTOM] : PRESETS}
        />
      </Field>

      {custom ? (
        <Field label="Custom duration" error={durationError ?? undefined}>
          <div className="flex gap-2">
            <Input
              type="number"
              min={1}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-28"
            />
            <Select
              value={unit}
              onChange={(e) => setUnit(parseUnit(e.target.value))}
              aria-label="Duration unit"
            >
              <option value="minutes">minutes</option>
              <option value="hours">hours</option>
              <option value="days">days</option>
            </Select>
          </div>
        </Field>
      ) : null}

      <Field label="Winners" error={winnersError ?? undefined}>
        <Input
          type="number"
          min={1}
          max={MAX_WINNERS}
          value={winners}
          onChange={(e) => setWinners(e.target.value)}
          className="w-28"
        />
      </Field>

      {status ? <Callout tone={status.ok ? "success" : "danger"}>{status.message}</Callout> : null}

      <div className="flex justify-end border-t border-line pt-5">
        <Button onClick={start} disabled={pending || blocked}>
          {pending ? "Starting…" : "Start giveaway"}
        </Button>
      </div>
    </Panel>
  );
}

function parseUnit(value: string): Unit {
  if (value === "minutes" || value === "hours" || value === "days") return value;
  throw new Error(`Unknown duration unit: ${value}`);
}
