"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { boostGuild } from "./actions";
import { plural } from "@/lib/format";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { Callout } from "@/components/ui/callout";

type Status = { ok: boolean; message: string } | null;

const link = "font-medium text-signal hover:text-signal-bright";

export function BoostPanel({ guildId, tokens }: { guildId: string; tokens: number | null }) {
  const [status, setStatus] = useState<Status>(null);
  const [pending, startTransition] = useTransition();

  function boost() {
    setStatus(null);
    startTransition(async () => {
      const res = await boostGuild(guildId);
      setStatus(res.ok ? { ok: true, message: "Powered for 30 more days." } : { ok: false, message: res.error });
    });
  }

  let balance = "Couldn't load your token balance.";
  if (tokens === 0) balance = "No tokens left.";
  else if (tokens !== null) balance = `You have ${plural(tokens, "token")}.`;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-ink-muted">{balance}</p>
        <ConfirmButton
          onConfirm={boost}
          confirmLabel="Spend 1 token?"
          disabled={pending || tokens === 0}
        >
          {pending ? "Powering…" : "Power this server with 1 token"}
        </ConfirmButton>
      </div>
      {status ? <Callout tone={status.ok ? "success" : "danger"}>{status.message}</Callout> : null}
      <p className="text-[0.8125rem] text-ink-faint">
        Need more tokens?{" "}
        <Link href="/pricing" className={link}>
          See plans
        </Link>{" "}
        or check your{" "}
        <Link href="/dashboard/account" className={link}>
          account
        </Link>
        .
      </p>
    </div>
  );
}
