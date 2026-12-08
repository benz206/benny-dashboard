"use client";

import { useState, useTransition } from "react";
import { rerollGiveaway } from "./actions";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { CopyChip } from "@/components/ui/copy-chip";

type State =
  | { kind: "idle" }
  | { kind: "rerolled"; winnerIds: string[] }
  | { kind: "error"; error: string };

export function RerollButton({ guildId, id }: { guildId: string; id: number }) {
  const [state, setState] = useState<State>({ kind: "idle" });
  const [pending, startTransition] = useTransition();

  return (
    <span className="inline-flex items-center gap-2">
      {state.kind === "error" ? <span className="text-xs text-danger">{state.error}</span> : null}
      {state.kind === "rerolled" ? <RerollResult winnerIds={state.winnerIds} /> : null}
      <ConfirmButton
        size="sm"
        variant="secondary"
        confirmLabel="Reroll?"
        disabled={pending}
        onConfirm={() =>
          startTransition(async () => {
            const res = await rerollGiveaway(guildId, id);
            if (res.ok) setState({ kind: "rerolled", winnerIds: res.data.winner_ids });
            else setState({ kind: "error", error: res.error });
          })
        }
      >
        Reroll
      </ConfirmButton>
    </span>
  );
}

function RerollResult({ winnerIds }: { winnerIds: string[] }) {
  if (winnerIds.length === 0) {
    return <span className="text-xs whitespace-nowrap text-ink-faint">Nobody entered</span>;
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs whitespace-nowrap text-ink-muted">
      New winner
      {winnerIds.map((winnerId) => (
        <CopyChip key={winnerId} value={winnerId} />
      ))}
    </span>
  );
}
