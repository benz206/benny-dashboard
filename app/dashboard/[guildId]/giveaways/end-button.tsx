"use client";

import { useState, useTransition } from "react";
import { endGiveaway } from "./actions";
import { ConfirmButton } from "@/components/ui/confirm-button";

export function EndGiveawayButton({ guildId, id }: { guildId: string; id: number }) {
  const [state, setState] = useState<"idle" | "ending" | { error: string }>("idle");
  const [pending, startTransition] = useTransition();

  if (state === "ending") {
    return <span className="text-xs whitespace-nowrap text-ink-faint">Drawing within 30s</span>;
  }

  return (
    <span className="inline-flex items-center gap-2">
      {typeof state === "object" ? <span className="text-xs text-danger">{state.error}</span> : null}
      <ConfirmButton
        size="sm"
        variant="secondary"
        confirmLabel="End now?"
        disabled={pending}
        onConfirm={() =>
          startTransition(async () => {
            const res = await endGiveaway(guildId, id);
            setState(res.ok ? "ending" : { error: res.error });
          })
        }
      >
        End now
      </ConfirmButton>
    </span>
  );
}
