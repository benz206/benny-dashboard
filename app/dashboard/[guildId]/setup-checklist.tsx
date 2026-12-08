"use client";

import { useState, useTransition, type ReactNode } from "react";
import Link from "next/link";
import { Check, ChevronRight } from "lucide-react";
import { saveAutomod } from "./automod/actions";
import { RECOMMENDED_AUTOMOD_RULES, automodPresetOf } from "@/lib/defaults";
import { isSnowflake } from "@/lib/validation";
import { ChannelPicker } from "@/components/dashboard/directory";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/components/ui/cn";
import type { AutomodConfig } from "@/lib/api-schema-types";

export function SetupChecklist({
  guildId,
  logging,
  welcome,
  automod,
  automodReady,
  muteRole,
  engagement,
}: {
  guildId: string;
  logging: boolean;
  welcome: boolean;
  automod: AutomodConfig;
  automodReady: boolean;
  muteRole: boolean;
  engagement: boolean;
}) {
  const [logChannel, setLogChannel] = useState(automod.log_channel_id ?? "");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const base = `/dashboard/${guildId}`;

  function turnOnAutomod() {
    setError(null);
    startTransition(async () => {
      const res = await saveAutomod(guildId, {
        ...automod,
        ...RECOMMENDED_AUTOMOD_RULES,
        log_channel_id: logChannel.trim(),
        enabled: true,
      });
      if (!res.ok) setError(res.error);
    });
  }

  const preset = automodPresetOf(automod)?.value;
  const oneClick = preset === "recommended" || preset === "off";
  const automodAction = oneClick ? (
    <span className="flex items-center gap-2">
      <span className="w-44">
        <ChannelPicker
          value={logChannel}
          onChange={setLogChannel}
          noneLabel="Log channel…"
          aria-label="Automod log channel"
        />
      </span>
      <Button
        size="sm"
        variant="secondary"
        onClick={turnOnAutomod}
        disabled={pending || !isSnowflake(logChannel)}
      >
        {pending ? "Turning on…" : "Turn on"}
      </Button>
    </span>
  ) : (
    <SetupLink href={`${base}/automod`} />
  );

  const steps: { label: string; done: boolean; optional?: boolean; action: ReactNode }[] = [
    { label: "Add benny to your server", done: true, action: null },
    { label: "Pick a log channel", done: logging, action: <SetupLink href={`${base}/logging`} /> },
    { label: "Welcome new members", done: welcome, action: <SetupLink href={`${base}/welcome`} /> },
    { label: "Turn on Automod (Recommended)", done: automodReady, action: automodAction },
    { label: "Set a mute role", done: muteRole, optional: true, action: <SetupLink href={`${base}/moderation`} /> },
    {
      label: "Turn on levels or a starboard",
      done: engagement,
      optional: true,
      action: <SetupLink href={`${base}/levels`} />,
    },
  ];
  const doneCount = steps.filter((s) => s.done).length;

  return (
    <section className="space-y-2.5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-sm font-semibold text-ink-bright">Get set up</h2>
        <span className="text-xs text-ink-faint">
          {doneCount} of {steps.length} done
        </span>
      </div>
      <ul className="panel divide-y divide-line overflow-hidden">
        {steps.map((step) => (
          <li key={step.label} className="flex min-h-14 flex-wrap items-center gap-4 px-4 py-3">
            <span
              className={cn(
                "grid size-5 shrink-0 place-items-center rounded-full border",
                step.done ? "border-signal bg-signal text-on-signal" : "border-line-strong",
              )}
            >
              {step.done ? <Check className="size-3" strokeWidth={3} aria-hidden /> : null}
            </span>
            <span
              className={cn("min-w-0 flex-1 text-sm", step.done ? "text-ink-faint" : "text-ink-bright")}
            >
              {step.label}
              {step.optional ? <span className="ml-2 text-xs text-ink-faint">Optional</span> : null}
            </span>
            {step.done ? null : step.action}
          </li>
        ))}
      </ul>
      {error ? <p className="text-[0.8125rem] text-danger">{error}</p> : null}
    </section>
  );
}

function SetupLink({ href }: { href: string }) {
  return (
    <Link href={href} className={buttonVariants({ variant: "ghost", size: "sm" })}>
      Set up <ChevronRight className="size-3.5" aria-hidden />
    </Link>
  );
}
