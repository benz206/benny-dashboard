"use client";

import { useState, useTransition, type ReactNode } from "react";
import { savePrefixes } from "./actions";
import { LIMITS, validatePrefix } from "@/lib/validation";
import { ActionError } from "@/components/dashboard/action-error";
import { Panel } from "@/components/ui/panel";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";

type Status = { ok: boolean; message: ReactNode } | null;

export function PrefixesForm({
  guildId,
  initial,
  limit,
  max,
}: {
  guildId: string;
  initial: string[];
  limit: number;
  max: number;
}) {
  const [prefixes, setPrefixes] = useState<string[]>(initial);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>(null);
  const [pending, startTransition] = useTransition();

  const atCap = prefixes.length >= max;
  const dirty = JSON.stringify(prefixes) !== JSON.stringify(initial);

  function add() {
    const value = draft.trim();
    const err = validatePrefix(value);
    if (err) return setError(err);
    if (prefixes.includes(value)) return setError("That prefix is already in the list.");
    if (atCap) return setError(`At most ${max} prefixes.`);
    setPrefixes((prev) => [...prev, value]);
    setDraft("");
    setError(null);
    setStatus(null);
  }

  function remove(value: string) {
    setPrefixes((prev) => prev.filter((p) => p !== value));
    setStatus(null);
  }

  function save() {
    setStatus(null);
    startTransition(async () => {
      const res = await savePrefixes(guildId, prefixes);
      if (res.ok) {
        setPrefixes(res.data.prefixes);
        setStatus({ ok: true, message: "Prefixes saved." });
      } else {
        setStatus({
          ok: false,
          message: <ActionError guildId={guildId} error={res.error} needsPower={res.needsPower} />,
        });
      }
    });
  }

  return (
    <Panel className="space-y-5 p-6">
      <Field
        label="Add a prefix"
        hint={`Trimmed, max ${LIMITS.prefixLength} characters, no “:|:”. Leave the list empty to use the global default.`}
        aside={`${prefixes.length} / ${limit}`}
        error={error ?? undefined}
      >
        <div className="flex gap-2">
          <Input
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value);
              if (error) setError(null);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                add();
              }
            }}
            placeholder="!"
            disabled={atCap}
            className="font-mono"
            aria-label="New prefix"
          />
          <Button type="button" variant="secondary" onClick={add} disabled={atCap || !draft.trim()}>
            Add
          </Button>
        </div>
      </Field>

      <div>
        <p className="eyebrow mb-3">Active prefixes</p>
        {prefixes.length === 0 ? (
          <p className="rounded-md border border-dashed border-line px-4 py-6 text-center text-sm text-ink-faint">
            No custom prefixes. benny answers to the global default.
          </p>
        ) : (
          <ul className="flex flex-wrap gap-2">
            {prefixes.map((p) => (
              <li
                key={p}
                className="flex items-center gap-2 rounded-md border border-line bg-canvas py-1 pl-2.5 pr-1"
              >
                <code className="font-mono text-sm text-ink">{p}</code>
                <button
                  type="button"
                  onClick={() => remove(p)}
                  aria-label={`Remove prefix ${p}`}
                  className="grid size-5 place-items-center rounded-xs text-ink-faint transition-colors hover:bg-surface-2 hover:text-danger"
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {status ? (
        <Callout tone={status.ok ? "success" : "danger"}>{status.message}</Callout>
      ) : null}

      <div className="flex items-center justify-between border-t border-line pt-5">
        <p className="font-mono text-xs text-ink-faint">
          {dirty ? "unsaved changes" : "in sync"}
        </p>
        <Button onClick={save} disabled={pending || !dirty}>
          {pending ? "Saving…" : "Save prefixes"}
        </Button>
      </div>
    </Panel>
  );
}
