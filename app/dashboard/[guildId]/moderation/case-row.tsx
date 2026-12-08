"use client";

import { useState, useTransition } from "react";
import { Pencil } from "lucide-react";
import { deleteCase, editCaseReason } from "./actions";
import { Badge } from "@/components/ui/badge";
import { CopyChip } from "@/components/ui/copy-chip";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { Td, Tr } from "@/components/ui/table";
import { useAdvancedMode } from "@/components/dashboard/advanced-mode";
import type { Case } from "@/lib/api-schema-types";

function actionTone(action: string): "danger" | "idle" | "online" | "neutral" {
  const a = action.toLowerCase();
  if (a.includes("ban") && !a.startsWith("un")) return "danger";
  if (a.startsWith("un")) return "online";
  if (a.includes("kick") || a.includes("mute") || a.includes("timeout")) return "idle";
  return "neutral";
}

export function CaseRow({
  guildId,
  c,
  when,
}: {
  guildId: string;
  c: Case;
  when: { created: string; createdTitle: string; expires: string | null };
}) {
  const { advanced } = useAdvancedMode();
  const [reason, setReason] = useState(c.reason);
  const [draft, setDraft] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function save() {
    if (draft === null) return;
    setError(null);
    startTransition(async () => {
      const res = await editCaseReason(guildId, c.case_number, draft);
      if (res.ok) {
        setReason(res.data.reason);
        setDraft(null);
      } else {
        setError(res.error);
      }
    });
  }

  function remove() {
    setError(null);
    startTransition(async () => {
      const res = await deleteCase(guildId, c.case_number);
      if (!res.ok) setError(res.error);
    });
  }

  return (
    <Tr className="group">
      <Td className="font-mono text-xs tabular-nums text-ink-faint">
        #{String(c.case_number).padStart(3, "0")}
      </Td>
      <Td>
        <span className="flex items-center gap-1.5">
          <Badge tone={actionTone(c.action_type)}>{c.action_type}</Badge>
          {c.active ? <Badge tone="online">active</Badge> : null}
        </span>
      </Td>
      <Td className="max-w-72 min-w-48">
        {draft === null ? (
          <button
            type="button"
            onClick={() => setDraft(reason)}
            className="flex w-full items-center gap-2 text-left"
            title="Edit reason"
          >
            <span className="truncate text-ink-bright">{reason || "No reason provided."}</span>
            <Pencil
              className="size-3.5 shrink-0 text-ink-faint opacity-0 transition-opacity group-hover:opacity-100"
              aria-hidden
            />
          </button>
        ) : (
          <form
            className="flex items-center gap-1.5"
            onSubmit={(e) => {
              e.preventDefault();
              save();
            }}
          >
            <Input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => e.key === "Escape" && setDraft(null)}
              autoFocus
              aria-label={`Reason for case ${c.case_number}`}
              className="h-8"
            />
            <Button size="sm" type="submit" disabled={pending || !draft.trim()}>
              Save
            </Button>
          </form>
        )}
        {error ? <p className="mt-1 text-xs text-danger">{error}</p> : null}
      </Td>
      <Td>
        <CopyChip value={c.target_id} />
        <p className="mt-1 text-xs text-ink-faint" title={c.moderator_id}>
          by …{c.moderator_id.slice(-4)}
        </p>
      </Td>
      <Td className="text-right whitespace-nowrap">
        <p className="text-[0.8125rem] text-ink-muted" title={when.createdTitle}>
          {when.created}
        </p>
        {when.expires ? <p className="text-xs text-ink-faint">expires {when.expires}</p> : null}
      </Td>
      <Td className="w-0 text-right">
        {advanced ? (
          <ConfirmButton
            size="sm"
            variant="ghost"
            confirmLabel="Delete?"
            disabled={pending}
            onConfirm={remove}
          >
            Delete
          </ConfirmButton>
        ) : null}
      </Td>
    </Tr>
  );
}
