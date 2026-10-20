"use client";

import { useState, useTransition } from "react";
import { liftInfraction } from "./actions";
import { Button } from "@/components/ui/button";

export function LiftButton({ guildId, caseNumber }: { guildId: string; caseNumber: number }) {
  const [state, setState] = useState<"idle" | "lifting" | { error: string }>("idle");
  const [pending, startTransition] = useTransition();

  if (state === "lifting") {
    return <span className="text-xs text-ink-faint">Lifting within 30s</span>;
  }

  return (
    <span className="inline-flex items-center gap-2">
      {typeof state === "object" ? <span className="text-xs text-danger">{state.error}</span> : null}
      <Button
        size="sm"
        variant="secondary"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            const res = await liftInfraction(guildId, caseNumber);
            setState(res.ok ? "lifting" : { error: res.error });
          })
        }
      >
        Lift
      </Button>
    </span>
  );
}
