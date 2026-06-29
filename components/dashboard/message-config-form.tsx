"use client";

import { useState, useTransition } from "react";
import type { ActionResult } from "@/lib/action-result";
import type { MessageConfig } from "@/lib/api-schema-types";
import { isSnowflake } from "@/lib/validation";
import { Panel } from "@/components/ui/panel";
import { Field } from "@/components/ui/field";
import { Input, Textarea } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";

type SaveAction = (guildId: string, body: MessageConfig) => Promise<ActionResult<MessageConfig>>;
type Status = { ok: boolean; message: string } | null;

export function MessageConfigForm({
  guildId,
  initial,
  action,
  kind,
}: {
  guildId: string;
  initial: MessageConfig;
  action: SaveAction;
  kind: "welcome" | "goodbye";
}) {
  const [enabled, setEnabled] = useState(initial.enabled);
  const [channelId, setChannelId] = useState(initial.channel_id ?? "");
  const [message, setMessage] = useState(initial.message);
  const [embed, setEmbed] = useState(initial.embed_json ?? "");
  const [status, setStatus] = useState<Status>(null);
  const [pending, startTransition] = useTransition();

  const channelError = channelId.trim() && !isSnowflake(channelId) ? "Must be a channel id." : null;
  const embedError = (() => {
    if (!embed.trim()) return null;
    try {
      const parsed = JSON.parse(embed);
      if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed))
        return "Embed must be a JSON object.";
      return null;
    } catch {
      return "Embed is not valid JSON.";
    }
  })();

  const blocked = Boolean(channelError || embedError || (enabled && !message.trim()));

  function save() {
    setStatus(null);
    const body: MessageConfig = {
      enabled,
      message,
      channel_id: channelId.trim() || null,
      embed_json: embed.trim() || null,
    };
    startTransition(async () => {
      const res = await action(guildId, body);
      if (res.ok) {
        setEnabled(res.data.enabled);
        setChannelId(res.data.channel_id ?? "");
        setMessage(res.data.message);
        setEmbed(res.data.embed_json ?? "");
        setStatus({ ok: true, message: `${cap(kind)} message saved.` });
      } else {
        setStatus({ ok: false, message: res.error });
      }
    });
  }

  return (
    <Panel index={`${kind} / config`} className="space-y-7 p-6 sm:p-8">
      <label className="flex items-center justify-between gap-4">
        <span>
          <span className="block text-sm font-semibold text-ink">
            {kind === "welcome" ? "Greet new members" : "Send a farewell"}
          </span>
          <span className="mt-0.5 block text-[0.8125rem] text-ink-faint">
            {enabled ? "This message is live." : "Currently disabled."}
          </span>
        </span>
        <Switch checked={enabled} onCheckedChange={setEnabled} label="Enabled" />
      </label>

      <div className="rule-fade" />

      <Field
        label="Channel id"
        hint="The channel benny posts in. Right-click a channel in Discord → Copy ID."
        error={channelError ?? undefined}
      >
        <Input
          value={channelId}
          onChange={(e) => setChannelId(e.target.value)}
          placeholder="123456789012345678"
          inputMode="numeric"
          className="font-mono"
        />
      </Field>

      <Field
        label="Message"
        hint="A TagScript template. Use placeholders like {user} and {server}."
        aside={`${message.length} chars`}
        error={enabled && !message.trim() ? "Required while enabled." : undefined}
      >
        <Textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Welcome {user.mention} to {server}! You're member #{server.membercount}."
          rows={4}
        />
      </Field>

      <Field
        label="Embed JSON"
        hint="Optional. A JSON object describing a rich embed. Leave blank for a plain message."
        error={embedError ?? undefined}
      >
        <Textarea
          value={embed}
          onChange={(e) => setEmbed(e.target.value)}
          placeholder='{ "title": "Welcome!", "color": 8978601 }'
          rows={4}
          className="font-mono text-[0.8125rem]"
          spellCheck={false}
        />
      </Field>

      {status ? (
        <Callout tone={status.ok ? "success" : "danger"}>{status.message}</Callout>
      ) : null}

      <div className="flex items-center justify-between border-t border-line pt-5">
        <p className="font-mono text-xs text-ink-faint">
          {enabled ? "● live" : "○ disabled"}
        </p>
        <Button onClick={save} disabled={pending || blocked}>
          {pending ? "Saving…" : "Save changes"}
        </Button>
      </div>
    </Panel>
  );
}

function cap(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
