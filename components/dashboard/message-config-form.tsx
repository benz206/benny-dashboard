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
import { useAdvancedMode } from "@/components/dashboard/advanced-mode";
import { EmbedBuilder } from "@/components/dashboard/embed-builder";
import { DiscordPreview, PreviewFrame, parseEmbed } from "@/components/discord/discord-preview";
import { GOODBYE_DEFAULT, WELCOME_DEFAULT, type MessagePayload } from "@/lib/templates";
import { embedErrors, hasEmbedErrors, readEmbed, writeEmbed } from "@/lib/embed";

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
  const { advanced } = useAdvancedMode();
  const [enabled, setEnabled] = useState(initial.enabled);
  const [channelId, setChannelId] = useState(initial.channel_id ?? "");
  const [message, setMessage] = useState(initial.message);
  const [embed, setEmbed] = useState(initial.embed_json ?? "");
  const [builderOpen, setBuilderOpen] = useState(false);
  const [status, setStatus] = useState<Status>(null);
  const [pending, startTransition] = useTransition();

  const channelError = channelId.trim() && !isSnowflake(channelId) ? "Must be a channel id." : null;
  const source = readEmbed(embed);
  const embedError = source.kind === "invalid" ? source.error : null;
  const builderErrors = source.kind === "draft" ? embedErrors(source.draft) : null;
  const builderInvalid = !advanced && builderErrors !== null && hasEmbedErrors(builderErrors);
  const showBuilder = builderOpen || embed.trim() !== "";

  const blocked = Boolean(
    channelError || embedError || builderInvalid || (enabled && !message.trim()),
  );
  const previewEmbed = embedError ? null : parseEmbed(embed);

  function insertPlaceholder(token: string) {
    setMessage((m) => (m && !m.endsWith(" ") && m.length > 0 ? `${m} ${token}` : `${m}${token}`));
  }

  function applyTemplate() {
    const template = TEMPLATES[kind];
    setMessage(template.content ?? "");
    setEmbed(template.embed ? JSON.stringify(template.embed, null, 2) : "");
  }

  function clearEmbed() {
    setEmbed("");
    setBuilderOpen(false);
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

  const rawEmbedField = (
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
  );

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

        {advanced ? (
          rawEmbedField
        ) : (
          <section className="space-y-5 rounded-md border border-line p-4">
            <div className="flex items-start justify-between gap-4">
              <span>
                <span className="block text-sm font-semibold text-ink-bright">Rich embed</span>
                <span className="mt-0.5 block text-[0.8125rem] text-ink-muted">
                  Optional card under the message. TagScript tokens work in its text.
                </span>
              </span>
              {showBuilder ? (
                <Button variant="ghost" size="sm" onClick={clearEmbed}>
                  Clear embed
                </Button>
              ) : (
                <Button variant="secondary" size="sm" onClick={() => setBuilderOpen(true)}>
                  Add embed
                </Button>
              )}
            </div>
            {source.kind === "draft" && builderErrors && showBuilder ? (
              <EmbedBuilder
                draft={source.draft}
                errors={builderErrors}
                onChange={(next) => {
                  setBuilderOpen(true);
                  setEmbed(writeEmbed(next));
                }}
              />
            ) : null}
            {source.kind === "custom" ? (
              <Callout>
                This embed uses settings the builder can&apos;t edit, so it stays as JSON. Edit it
                below or in Advanced mode, or clear it to start over.
              </Callout>
            ) : null}
            {source.kind === "draft" ? null : rawEmbedField}
          </section>
        )}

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
