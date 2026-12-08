"use client";

import { useState, useTransition, type ReactNode } from "react";
import { saveRoles } from "./actions";
import { isSnowflake } from "@/lib/validation";
import { ActionError } from "@/components/dashboard/action-error";
import { Panel } from "@/components/ui/panel";
import { Field } from "@/components/ui/field";
import { RoleName, RolePicker } from "@/components/dashboard/directory";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import type { RolesConfig } from "@/lib/api-schema-types";

type Status = { ok: boolean; message: ReactNode } | null;

export function RolesForm({
  guildId,
  initial,
  limit,
  max,
}: {
  guildId: string;
  initial: RolesConfig;
  limit: number;
  max: number;
}) {
  const [autoroles, setAutoroles] = useState<string[]>(initial.autoroles);
  const [sticky, setSticky] = useState(initial.sticky_enabled);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>(null);
  const [pending, startTransition] = useTransition();

  const atCap = autoroles.length >= max;

  function add() {
    const value = draft.trim();
    if (!isSnowflake(value)) return setError("Enter a valid role id.");
    if (autoroles.includes(value)) return setError("That role is already in the list.");
    if (atCap) return setError(`At most ${max} autoroles.`);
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
        setStatus({
          ok: false,
          message: <ActionError guildId={guildId} error={res.error} needsPower={res.needsPower} />,
        });
      }
    });
  }

  return (
    <Panel className="space-y-6 p-6">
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
        hint="Roles granted automatically when a member joins."
        aside={`${autoroles.length} / ${limit}`}
        error={error ?? undefined}
      >
        <div className="flex gap-2">
          <RolePicker
            value={draft}
            onChange={(v) => {
              setDraft(v);
              if (error) setError(null);
            }}
            exclude={autoroles}
            noneLabel="Select a role"
            disabled={atCap}
            aria-label="New autorole"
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
            No autoroles. New members keep the server&rsquo;s default permissions.
          </p>
        ) : (
          <ul className="space-y-2">
            {autoroles.map((r) => (
              <li
                key={r}
                className="flex items-center justify-between rounded-md border border-line bg-canvas py-2 pl-3 pr-2"
              >
                <span className="min-w-0 text-sm">
                  <RoleName id={r} />
                </span>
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
        <p className="font-mono text-xs text-ink-faint">{sticky ? "sticky on" : "sticky off"}</p>
        <Button onClick={save} disabled={pending}>
          {pending ? "Saving…" : "Save roles"}
        </Button>
      </div>
    </Panel>
  );
}
