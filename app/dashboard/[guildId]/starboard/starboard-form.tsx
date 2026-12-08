"use client";

import { useState, useTransition } from "react";
import { saveStarboard } from "./actions";
import { isSnowflake } from "@/lib/validation";
import { Panel } from "@/components/ui/panel";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { ChannelPicker } from "@/components/dashboard/directory";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import { AdvancedSection, useAdvancedMode } from "@/components/dashboard/advanced-mode";
import { STARBOARD_DEFAULTS } from "@/lib/defaults";
import type { StarboardConfig } from "@/lib/api-schema-types";

type Status = { ok: boolean; message: string } | null;

export function StarboardForm({
  guildId,
  initial,
}: {
  guildId: string;
  initial: StarboardConfig;
}) {
  const { advanced } = useAdvancedMode();
  const [enabled, setEnabled] = useState(initial.enabled);
  const [channel, setChannel] = useState(initial.channel_id ?? "");
  const [threshold, setThreshold] = useState(String(initial.threshold));
  const [emoji, setEmoji] = useState(initial.emoji);
  const [selfStar, setSelfStar] = useState(initial.self_star);
  const [status, setStatus] = useState<Status>(null);
  const [pending, startTransition] = useTransition();

  const count = Number(threshold);

  const channelError = channel.trim()
    ? isSnowflake(channel)
      ? null
      : "Must be a channel id."
    : enabled
      ? "A channel is required to enable the starboard."
      : null;
  const thresholdError =
    !Number.isInteger(count) || count < 1 ? "Must be a whole number, at least 1." : null;
  const emojiError = emoji.trim() ? null : "An emoji is required.";
  const blocked = Boolean(channelError || thresholdError || emojiError);

  function save() {
    setStatus(null);
    startTransition(async () => {
      const res = await saveStarboard(guildId, {
        enabled,
        channel_id: channel.trim() || null,
        threshold: count,
        emoji: emoji.trim(),
        self_star: selfStar,
      });
      if (res.ok) {
        setStatus({ ok: true, message: "Starboard settings saved." });
      } else {
        setStatus({ ok: false, message: res.error });
      }
    });
  }

  return (
    <div className="space-y-6">
      <Panel className="space-y-6 p-6">
        <label className="flex items-center justify-between gap-4">
          <span>
            <span className="block text-sm font-semibold text-ink">Starboard</span>
            <span className="mt-0.5 block text-[0.8125rem] text-ink-faint">
              Mirror messages into a channel once enough people react to them.
            </span>
          </span>
          <Switch checked={enabled} onCheckedChange={setEnabled} label="Starboard enabled" />
        </label>

        <div className="rule-fade" />

        <Field
          label="Starboard channel"
          hint="Where starred messages are posted."
          error={channelError ?? undefined}
        >
          <ChannelPicker
            value={channel}
            onChange={setChannel}
          />
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            label="Threshold"
            hint="Reactions needed before a message is posted."
            error={thresholdError ?? undefined}
          >
            <Input
              type="number"
              min={1}
              value={threshold}
              onChange={(e) => setThreshold(e.target.value)}
            />
          </Field>

          <Field
            label="Emoji"
            hint={
              advanced
                ? "Matched exactly. Use <:name:id> for a custom emoji."
                : "The reaction that counts as a star."
            }
            error={emojiError ?? undefined}
          >
            <Input value={emoji} onChange={(e) => setEmoji(e.target.value)} placeholder="⭐" />
          </Field>
        </div>

        <AdvancedSection
          bare
          title="More options"
          customized={selfStar === STARBOARD_DEFAULTS.self_star ? 0 : 1}
        >
          <label className="flex items-center justify-between gap-4">
            <span>
              <span className="block text-sm font-semibold text-ink">Count self-stars</span>
              <span className="mt-0.5 block text-[0.8125rem] text-ink-faint">
                Whether an author starring their own message counts toward the threshold.
              </span>
            </span>
            <Switch checked={selfStar} onCheckedChange={setSelfStar} label="Count self-stars" />
          </label>
        </AdvancedSection>
      </Panel>

      {status ? <Callout tone={status.ok ? "success" : "danger"}>{status.message}</Callout> : null}

      <div className="flex items-center justify-between gap-4">
        <p className="font-mono text-xs text-ink-faint">
          {enabled ? `${emoji.trim() || "?"} × ${count || "?"}` : "disabled"}
        </p>
        <Button onClick={save} disabled={pending || blocked}>
          {pending ? "Saving…" : "Save starboard"}
        </Button>
      </div>
    </div>
  );
}
