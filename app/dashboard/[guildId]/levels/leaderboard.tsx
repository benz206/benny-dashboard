"use client";

import { useState, useTransition } from "react";
import { Pencil } from "lucide-react";
import { resetAllXp, resetMemberXp, setMemberXp } from "./actions";
import { CopyChip } from "@/components/ui/copy-chip";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { Td, Tr } from "@/components/ui/table";
import { useAdvancedMode } from "@/components/dashboard/advanced-mode";
import type { LeaderboardEntry } from "@/lib/api-schema-types";

export function ResetAllButton({ guildId }: { guildId: string }) {
  const { advanced } = useAdvancedMode();
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  if (!advanced) return null;
  return (
    <span className="inline-flex items-center gap-2">
      {error ? <span className="text-xs text-danger">{error}</span> : null}
      <ConfirmButton
        size="sm"
        variant="ghost"
        confirmLabel="Reset everyone?"
        disabled={pending}
        onConfirm={() =>
          startTransition(async () => {
            const res = await resetAllXp(guildId);
            setError(res.ok ? null : res.error);
          })
        }
      >
        Reset all XP
      </ConfirmButton>
    </span>
  );
}

export function LeaderboardRow({ guildId, entry }: { guildId: string; entry: LeaderboardEntry }) {
  const { advanced } = useAdvancedMode();
  const [draft, setDraft] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const pct = entry.xp_for_next > 0 ? (entry.xp_into_level / entry.xp_for_next) * 100 : 0;
  const xp = Number(draft);
  const invalid = draft !== null && (!Number.isInteger(xp) || xp < 0 || draft.trim() === "");

  function save() {
    if (draft === null || invalid) return;
    setError(null);
    startTransition(async () => {
      const res = await setMemberXp(guildId, entry.user_id, xp);
      if (res.ok) setDraft(null);
      else setError(res.error);
    });
  }

  function reset() {
    setError(null);
    startTransition(async () => {
      const res = await resetMemberXp(guildId, entry.user_id);
      if (!res.ok) setError(res.error);
    });
  }

  return (
    <Tr className="group">
      <Td className="text-right tabular-nums text-ink-faint">{entry.rank}</Td>
      <Td>
        <CopyChip value={entry.user_id} />
        {error ? <p className="mt-1 text-xs text-danger">{error}</p> : null}
      </Td>
      <Td>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-2">
          <div className="h-full rounded-full bg-signal" style={{ width: `${pct}%` }} />
        </div>
      </Td>
      <Td className="text-right tabular-nums font-medium text-ink-bright">{entry.level}</Td>
      <Td className="text-right tabular-nums text-ink-muted">
        {advanced && draft === null ? (
          <button
            type="button"
            onClick={() => setDraft(String(entry.xp))}
            className="inline-flex items-center gap-1.5"
            title="Edit XP"
          >
            <Pencil
              className="size-3 text-ink-faint opacity-0 transition-opacity group-hover:opacity-100"
              aria-hidden
            />
            {entry.xp.toLocaleString()}
          </button>
        ) : null}
        {!advanced ? entry.xp.toLocaleString() : null}
        {advanced && draft !== null ? (
          <form
            className="flex items-center justify-end gap-1.5"
            onSubmit={(e) => {
              e.preventDefault();
              save();
            }}
          >
            <div className="w-28">
              <Input
                type="number"
                min={0}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => e.key === "Escape" && setDraft(null)}
                autoFocus
                aria-label="Total XP"
                className="h-8 text-right"
              />
            </div>
            <Button size="sm" type="submit" disabled={pending || invalid}>
              Save
            </Button>
          </form>
        ) : null}
      </Td>
      <Td className="w-0 text-right">
        {advanced ? (
          <ConfirmButton
            size="sm"
            variant="ghost"
            confirmLabel="Reset?"
            disabled={pending}
            onConfirm={reset}
          >
            Reset
          </ConfirmButton>
        ) : null}
      </Td>
    </Tr>
  );
}
