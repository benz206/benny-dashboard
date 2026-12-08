"use client";

import { useState, useTransition } from "react";
import type { ActionResult } from "@/lib/action-result";
import type { MessageConfig } from "@/lib/api-schema-types";
import { isSnowflake } from "@/lib/validation";
import { Panel } from "@/components/ui/panel";
import { Field } from "@/components/ui/field";
import { Textarea } from "@/components/ui/input";
import { ChannelPicker } from "@/components/dashboard/directory";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import { AdvancedSection } from "@/components/dashboard/advanced-mode";
import { DiscordPreview, PreviewFrame, parseEmbed } from "@/components/discord/discord-preview";
import { GOODBYE_DEFAULT, WELCOME_DEFAULT, type MessagePayload } from "@/lib/templates";

type SaveAction = (guildId: string, body: MessageConfig) => Promise<ActionResult<MessageConfig>>;
type Status = { ok: boolean; message: string } | null;

const PLACEHOLDERS = ["{user.mention}", "{user}", "{server}", "{server.member_count}"];

const TEMPLATES: Record<"welcome" | "goodbye", MessagePayload> = {
  welcome: WELCOME_DEFAULT,
  goodbye: GOODBYE_DEFAULT,
};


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
  const previewEmbed = embedError ? null : parseEmbed(embed);

  function insertPlaceholder(token: string) {
    setMessage((m) => (m && !m.endsWith(" ") && m.length > 0 ? `${m} ${token}` : `${m}${token}`));
  }

  function applyTemplate() {
    const template = TEMPLATES[kind];
    setMessage(template.content ?? "");
    setEmbed(template.embed ? JSON.stringify(template.embed, null, 2) : "");
  }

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
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,30rem)] xl:items-start">
      <Panel className="space-y-6 p-6">
        <label className="flex items-center justify-between gap-4">
          <span>
            <span className="block text-sm font-semibold text-ink">
              {kind === "welcome" ? "Greet new members" : "Send a farewell"}
            </span>
            <span className="mt-0.5 block text-[0.8125rem] text-ink-faint">
              {enabled ? "benny will post this message." : "Currently disabled."}
            </span>
          </span>
          <Switch checked={enabled} onCheckedChange={setEnabled} label="Enabled" />
        </label>

        <div className="rule-fade" />

        <Field
          label="Channel"
          hint="The channel benny posts in."
          error={channelError ?? undefined}
        >
          <ChannelPicker
            value={channelId}
            onChange={setChannelId}
          />
        </Field>

        <Field
          label="Message"
          hint="A TagScript template. Click a token below to insert it."
          aside={`${message.length} chars`}
          error={enabled && !message.trim() ? "Required while enabled." : undefined}
        >
          <Textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Welcome {user.mention} to {server}! You're member #{server.member_count}."
            rows={4}
          />
          <div className="flex flex-wrap gap-1.5 pt-1">
            {PLACEHOLDERS.map((token) => (
              <button
                key={token}
                type="button"
                onClick={() => insertPlaceholder(token)}
                className="rounded-md bg-surface-2/60 px-2 py-1 font-mono text-xs text-ink-muted transition-colors hover:bg-surface-2 hover:text-signal"
              >
                {token}
              </button>
            ))}
            <Button variant="ghost" size="sm" className="ml-auto" onClick={applyTemplate}>
              Use template
            </Button>
          </div>
        </Field>

        <AdvancedSection
          bare
          title="Rich embed"
          customized={embed.trim() ? 1 : 0}
          invalid={embedError ? 1 : 0}
        >
          <Field
            label="Embed JSON"
            hint="Optional. A JSON object describing a rich embed. Leave blank for a plain message."
            error={embedError ?? undefined}
          >
            <Textarea
              value={embed}
              onChange={(e) => setEmbed(e.target.value)}
              placeholder='{ "title": "Welcome!", "color": 16007990 }'
              rows={4}
              className="font-mono text-[0.8125rem]"
              spellCheck={false}
            />
          </Field>
        </AdvancedSection>

        {status ? (
          <Callout tone={status.ok ? "success" : "danger"}>{status.message}</Callout>
        ) : null}

        <div className="flex items-center justify-between border-t border-line pt-5">
          <p className="font-mono text-xs text-ink-faint">{enabled ? "enabled" : "disabled"}</p>
          <Button onClick={save} disabled={pending || blocked}>
            {pending ? "Saving…" : "Save changes"}
          </Button>
        </div>
      </Panel>

      <div className="xl:sticky xl:top-24">
        <PreviewFrame>
          <DiscordPreview
            channelName={kind === "welcome" ? "welcome" : "goodbye"}
            content={message}
            embed={previewEmbed}
          />
        </PreviewFrame>
      </div>
    </div>
  );
}

function cap(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
