"use client";

import Link from "next/link";
import { useState, useTransition, type ReactNode } from "react";
import { saveLogging, setLoggingChannel } from "./actions";
import { isDiscordWebhook, isSnowflake } from "@/lib/validation";
import { Panel } from "@/components/ui/panel";
import { Field } from "@/components/ui/field";
import { MonoInput } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import { Badge } from "@/components/ui/badge";
import { AdvancedSection } from "@/components/dashboard/advanced-mode";
import { ActionError } from "@/components/dashboard/action-error";
import { ChannelName, ChannelPicker } from "@/components/dashboard/directory";
import type { DirectoryChannel, LogEvent, LoggingConfig } from "@/lib/api-schema-types";

type Status = { ok: boolean; message: ReactNode } | null;

const LOG_EVENTS: { value: LogEvent; label: string }[] = [
  { value: "message_edit", label: "Message edits" },
  { value: "message_delete", label: "Message deletions" },
  { value: "member_join", label: "Member joins" },
  { value: "member_leave", label: "Member leaves" },
  { value: "member_ban", label: "Bans" },
  { value: "member_unban", label: "Unbans" },
  { value: "channel_create", label: "Channels created" },
  { value: "channel_delete", label: "Channels deleted" },
  { value: "role_create", label: "Roles created" },
  { value: "role_delete", label: "Roles deleted" },
];

const IGNORABLE_CHANNELS: DirectoryChannel["kind"][] = ["text", "announcement", "forum", "voice", "stage"];
const MAX_IGNORED_CHANNELS = 50;

export function LoggingForm({
  guildId,
  initial,
  powered,
}: {
  guildId: string;
  initial: LoggingConfig;
  powered: boolean;
}) {
  const [enabled, setEnabled] = useState(initial.enabled);
  const [webhook, setWebhook] = useState(initial.webhook_url);
  const [target, setTarget] = useState({ channelId: initial.channel_id, webhook: initial.webhook_url });
  const [logChannel, setLogChannel] = useState(initial.channel_id ?? "");
  const [disabledEvents, setDisabledEvents] = useState<LogEvent[]>(initial.disabled_events);
  const [ignored, setIgnored] = useState<string[]>(initial.ignored_channel_ids);
  const [channelDraft, setChannelDraft] = useState("");
  const [channelError, setChannelError] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>(null);
  const [pending, startTransition] = useTransition();

  const webhookError =
    webhook.trim() && !isDiscordWebhook(webhook) ? "Must be a Discord webhook URL." : null;
  const enableError = enabled && !webhook.trim() ? "Pick a log channel before enabling logging." : null;
  const blocked = Boolean(webhookError || enableError);
  const ignoredFull = ignored.length >= MAX_IGNORED_CHANNELS;

  function setLogged(event: LogEvent, logged: boolean) {
    setDisabledEvents((prev) => (logged ? prev.filter((e) => e !== event) : [...prev, event]));
  }

  function ignoreChannel() {
    const id = channelDraft.trim();
    if (!isSnowflake(id)) return setChannelError("Enter a valid channel id.");
    if (ignored.includes(id)) return setChannelError("That channel is already ignored.");
    if (ignoredFull) return setChannelError(`At most ${MAX_IGNORED_CHANNELS} channels.`);
    setIgnored((prev) => [...prev, id]);
    setChannelDraft("");
    setChannelError(null);
  }

  function applyTarget(config: LoggingConfig) {
    setTarget({ channelId: config.channel_id, webhook: config.webhook_url });
    setLogChannel(config.channel_id ?? "");
    setWebhook(config.webhook_url);
    setEnabled(config.enabled);
  }

  function fail(error: string, needsPower?: boolean) {
    setStatus({
      ok: false,
      message: <ActionError guildId={guildId} error={error} needsPower={needsPower} />,
    });
  }

  function logHere() {
    setStatus(null);
    startTransition(async () => {
      const res = await setLoggingChannel(guildId, logChannel);
      if (!res.ok) return fail(res.error, res.needsPower);
      applyTarget(res.data);
      setStatus({ ok: true, message: "Logging to that channel now." });
    });
  }

  function save() {
    setStatus(null);
    startTransition(async () => {
      const res = await saveLogging(guildId, {
        enabled,
        webhook_url: webhook.trim(),
        disabled_events: disabledEvents,
        ignored_channel_ids: ignored,
      });
      if (!res.ok) return fail(res.error, res.needsPower);
      applyTarget(res.data);
      setDisabledEvents(res.data.disabled_events);
      setIgnored(res.data.ignored_channel_ids);
      setStatus({ ok: true, message: "Logging settings saved." });
    });
  }

  return (
    <Panel className="space-y-6 p-6">
      <label className="flex items-center justify-between gap-4">
        <span>
          <span className="block text-sm font-semibold text-ink">Event logging</span>
          <span className="mt-0.5 block text-[0.8125rem] text-ink-faint">
            Post server events to a channel.
          </span>
        </span>
        <Switch checked={enabled} onCheckedChange={setEnabled} label="Enabled" />
      </label>

      <div className="rule-fade" />

      <Field
        label="Log channel"
        hint={
          <>
            Logging to <LogTarget channelId={target.channelId} webhook={target.webhook} />. benny
            posts through a webhook it creates in the channel.
          </>
        }
        error={enableError ?? undefined}
      >
        <div className="flex gap-2">
          <ChannelPicker value={logChannel} onChange={setLogChannel} noneLabel="Select a channel" />
          <Button
            type="button"
            variant="secondary"
            onClick={logHere}
            disabled={pending || !logChannel || logChannel === target.channelId}
          >
            Log here
          </Button>
        </div>
      </Field>

      <AdvancedSection
        bare
        title="Custom webhook"
        description="Send logs to a webhook you created instead."
        customized={target.channelId === null && target.webhook ? 1 : 0}
        invalid={webhookError ? 1 : 0}
      >
        <Field
          label="Webhook URL"
          hint="Server Settings → Integrations → Webhooks → Copy Webhook URL."
          error={webhookError ?? undefined}
        >
          <MonoInput
            value={webhook}
            onChange={(e) => setWebhook(e.target.value)}
            placeholder="https://discord.com/api/webhooks/…"
            type="url"
          />
        </Field>
      </AdvancedSection>

      <AdvancedSection bare title="Filters" customized={disabledEvents.length + ignored.length}>
        {powered ? null : (
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.8125rem] text-ink-muted">
            <Badge tone="signal">Powered servers</Badge>
            <span>Filters apply only while this server is powered. You can still remove them.</span>
            <Link
              href={`/dashboard/${guildId}/premium`}
              className="font-medium text-signal hover:text-signal-bright"
            >
              Power this server
            </Link>
          </div>
        )}

        <Field group label="Events to log">
          <div className="grid gap-2 sm:grid-cols-2">
            {LOG_EVENTS.map(({ value, label }) => {
              const logged = !disabledEvents.includes(value);
              return (
                <label key={value} className="flex items-center gap-2.5 text-sm text-ink">
                  <input
                    type="checkbox"
                    checked={logged}
                    disabled={!powered && logged}
                    onChange={(e) => setLogged(value, e.target.checked)}
                    className="size-4 accent-signal disabled:opacity-45"
                  />
                  {label}
                </label>
              );
            })}
          </div>
        </Field>

        <Field
          label="Ignored channels"
          hint="Message edits and deletions in these channels and their threads aren't logged."
          aside={`${ignored.length} / ${MAX_IGNORED_CHANNELS}`}
          error={channelError ?? undefined}
        >
          <div className="flex gap-2">
            <ChannelPicker
              value={channelDraft}
              onChange={(v) => {
                setChannelDraft(v);
                if (channelError) setChannelError(null);
              }}
              kinds={IGNORABLE_CHANNELS}
              noneLabel="Select a channel"
              disabled={!powered || ignoredFull}
              aria-label="Channel to ignore"
            />
            <Button
              type="button"
              variant="secondary"
              onClick={ignoreChannel}
              disabled={!powered || ignoredFull || !channelDraft.trim()}
            >
              Add
            </Button>
          </div>
        </Field>

        {ignored.length > 0 ? (
          <ul className="space-y-2">
            {ignored.map((id) => (
              <li
                key={id}
                className="flex items-center justify-between rounded-md border border-line bg-canvas py-2 pl-3 pr-2"
              >
                <span className="min-w-0 text-sm">
                  <ChannelName id={id} />
                </span>
                <button
                  type="button"
                  onClick={() => setIgnored((prev) => prev.filter((c) => c !== id))}
                  aria-label={`Stop ignoring channel ${id}`}
                  className="grid size-6 place-items-center rounded-xs text-ink-faint transition-colors hover:bg-surface-2 hover:text-danger"
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        ) : null}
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
  );
}

function LogTarget({ channelId, webhook }: { channelId: string | null; webhook: string }) {
  if (channelId) return <ChannelName id={channelId} />;
  if (webhook) return <span className="text-ink-bright">a custom webhook</span>;
  return <span className="text-ink-bright">nowhere yet</span>;
}
