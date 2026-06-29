"use client";

import { useState, useTransition } from "react";
import { saveRoles } from "./actions";
import { LIMITS, isSnowflake } from "@/lib/validation";
import { Panel } from "@/components/ui/panel";
import { Field } from "@/components/ui/field";
import { MonoInput } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import type { RolesConfig } from "@/lib/api-schema-types";

type Status = { ok: boolean; message: string } | null;

export function RolesForm({
  guildId,
  initial,
}: {
  guildId: string;
  initial: RolesConfig;
}) {
  const [autoroles, setAutoroles] = useState<string[]>(initial.autoroles);
  const [sticky, setSticky] = useState(initial.sticky_enabled);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>(null);
  const [pending, startTransition] = useTransition();

  const atCap = autoroles.length >= LIMITS.autoroles;

  function add() {
    const value = draft.trim();
    if (!isSnowflake(value)) return setError("Enter a valid role id.");
    if (autoroles.includes(value)) return setError("That role is already in the list.");
    if (atCap) return setError(`At most ${LIMITS.autoroles} autoroles.`);
    setAutoroles((prev) => [...prev, value]);
    setDraft("");
    setError(null);
    setStatus(null);
  }

  function remove(value: string) {
    setAutoroles((prev) => prev.filter((r) => r !== value));
    setStatus(null);
  }

  function save() {
    setStatus(null);
    startTransition(async () => {
      const res = await saveRoles(guildId, { autoroles, sticky_enabled: sticky });
      if (res.ok) {
        setAutoroles(res.data.autoroles);
        setSticky(res.data.sticky_enabled);
        setStatus({ ok: true, message: "Role settings saved." });
      } else {
        setStatus({ ok: false, message: res.error });
      }
    });
  }

  return (
    <Panel index="02 / roles" className="space-y-7 p-6 sm:p-8">
      <label className="flex items-center justify-between gap-4">
        <span>
          <span className="block text-sm font-semibold text-ink">Sticky roles</span>
          <span className="mt-0.5 block text-[0.8125rem] text-ink-faint">
            Restore a member&rsquo;s roles when they rejoin the server.
          </span>
        </span>
        <Switch checked={sticky} onCheckedChange={setSticky} label="Sticky roles" />
      </label>

      <div className="rule-fade" />

      <Field
        label="Add an autorole"
        hint="Roles granted automatically when a member joins. Right-click a role → Copy ID."
        aside={`${autoroles.length} / ${LIMITS.autoroles}`}
        error={error ?? undefined}
      >
        <div className="flex gap-2">
          <MonoInput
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
            placeholder="123456789012345678"
            inputMode="numeric"
            disabled={atCap}
            aria-label="New role id"
          />
          <Button type="button" variant="secondary" onClick={add} disabled={atCap || !draft.trim()}>
            Add
          </Button>
        </div>
      </Field>

      <div>
        <p className="eyebrow mb-3">Autoroles</p>
        {autoroles.length === 0 ? (
          <p className="rounded-md border border-dashed border-line px-4 py-6 text-center text-sm text-ink-faint">
            No autoroles — new members keep the server&rsquo;s default permissions.
          </p>
        ) : (
          <ul className="space-y-2">
            {autoroles.map((r) => (
              <li
                key={r}
                className="flex items-center justify-between rounded-sm border border-line bg-canvas-deep/50 py-2 pl-3 pr-2"
              >
                <code className="font-mono text-sm text-ink">{r}</code>
                <button
                  type="button"
                  onClick={() => remove(r)}
                  aria-label={`Remove role ${r}`}
                  className="grid size-6 place-items-center rounded-xs text-ink-faint transition-colors hover:bg-surface-2 hover:text-danger"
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
        <p className="font-mono text-xs text-ink-faint">{sticky ? "● sticky on" : "○ sticky off"}</p>
        <Button onClick={save} disabled={pending}>
          {pending ? "Saving…" : "Save roles"}
        </Button>
      </div>
    </Panel>
  );
}
