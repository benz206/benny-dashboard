"use client";

import { useState, useTransition } from "react";
import { saveLogging } from "./actions";
import { isDiscordWebhook } from "@/lib/validation";
import { Panel } from "@/components/ui/panel";
import { Field } from "@/components/ui/field";
import { MonoInput } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import type { LoggingConfig } from "@/lib/api-schema-types";

type Status = { ok: boolean; message: string } | null;

export function LoggingForm({
  guildId,
  initial,
}: {
  guildId: string;
  initial: LoggingConfig;
}) {
  const [enabled, setEnabled] = useState(initial.enabled);
  const [webhook, setWebhook] = useState(initial.webhook_url);
  const [status, setStatus] = useState<Status>(null);
  const [pending, startTransition] = useTransition();

  const webhookError =
    webhook.trim() && !isDiscordWebhook(webhook) ? "Must be a Discord webhook URL." : null;
  const enableError = enabled && !webhook.trim() ? "Add a webhook before enabling logging." : null;
  const blocked = Boolean(webhookError || enableError);

  function save() {
    setStatus(null);
    startTransition(async () => {
      const res = await saveLogging(guildId, { enabled, webhook_url: webhook.trim() });
      if (res.ok) {
        setEnabled(res.data.enabled);
        setWebhook(res.data.webhook_url);
        setStatus({ ok: true, message: "Logging settings saved." });
      } else {
        setStatus({ ok: false, message: res.error });
      }
    });
  }

  return (
    <Panel index="logging / config" className="space-y-7 p-6 sm:p-8">
      <label className="flex items-center justify-between gap-4">
        <span>
          <span className="block text-sm font-semibold text-ink">Event logging</span>
          <span className="mt-0.5 block text-[0.8125rem] text-ink-faint">
            Stream server events to a Discord webhook.
          </span>
        </span>
        <Switch checked={enabled} onCheckedChange={setEnabled} label="Enabled" />
      </label>

      <div className="rule-fade" />

      <Field
        label="Webhook URL"
        hint="Server Settings → Integrations → Webhooks → Copy Webhook URL."
        error={webhookError ?? enableError ?? undefined}
      >
        <MonoInput
          value={webhook}
          onChange={(e) => setWebhook(e.target.value)}
          placeholder="https://discord.com/api/webhooks/…"
          type="url"
        />
      </Field>

      {status ? (
        <Callout tone={status.ok ? "success" : "danger"}>{status.message}</Callout>
      ) : null}

      <div className="flex items-center justify-between border-t border-line pt-5">
        <p className="font-mono text-xs text-ink-faint">{enabled ? "● streaming" : "○ off"}</p>
        <Button onClick={save} disabled={pending || blocked}>
          {pending ? "Saving…" : "Save changes"}
        </Button>
      </div>
    </Panel>
  );
}
