"use client";

import { useState, useTransition } from "react";
import { saveModeration } from "./actions";
import { isSnowflake } from "@/lib/validation";
import { Panel } from "@/components/ui/panel";
import { Field } from "@/components/ui/field";
import { MonoInput } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import type { ModerationConfig } from "@/lib/api-schema-types";

type Status = { ok: boolean; message: string } | null;

export function MuteRoleForm({
  guildId,
  initial,
}: {
  guildId: string;
  initial: ModerationConfig;
}) {
  const [roleId, setRoleId] = useState(initial.mute_role_id ?? "");
  const [status, setStatus] = useState<Status>(null);
  const [pending, startTransition] = useTransition();

  const error = roleId.trim() && !isSnowflake(roleId) ? "Must be a role id." : null;

  function save() {
    setStatus(null);
    startTransition(async () => {
      const res = await saveModeration(guildId, { mute_role_id: roleId.trim() || null });
      if (res.ok) {
        setRoleId(res.data.mute_role_id ?? "");
        setStatus({ ok: true, message: "Mute role saved." });
      } else {
        setStatus({ ok: false, message: res.error });
      }
    });
  }

  return (
    <Panel index="mod / mute-role" className="space-y-6 p-6 sm:p-8">
      <Field
        label="Mute role id"
        hint="The role applied when a member is muted. Leave blank to unset."
        error={error ?? undefined}
      >
        <div className="flex gap-2">
          <MonoInput
            value={roleId}
            onChange={(e) => setRoleId(e.target.value)}
            placeholder="123456789012345678"
            inputMode="numeric"
          />
          <Button onClick={save} disabled={pending || Boolean(error)}>
            {pending ? "Saving…" : "Save"}
          </Button>
        </div>
      </Field>

      {status ? (
        <Callout tone={status.ok ? "success" : "danger"}>{status.message}</Callout>
      ) : null}
    </Panel>
  );
}
