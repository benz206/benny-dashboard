"use client";

import { useState, useTransition } from "react";
import { saveModeration } from "./actions";
import { isSnowflake } from "@/lib/validation";
import { Panel } from "@/components/ui/panel";
import { RolePicker } from "@/components/dashboard/directory";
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
    <Panel
      title="Mute role"
      description="The role applied when a member is muted. Choose None to unset."
      className="space-y-5 p-6"
    >
      <div className="space-y-1.5">
        <div className="flex gap-2">
          <RolePicker value={roleId} onChange={setRoleId} aria-label="Mute role" />
          <Button onClick={save} disabled={pending || Boolean(error)}>
            {pending ? "Saving…" : "Save"}
          </Button>
        </div>
        {error ? <p className="text-[0.8125rem] text-danger">{error}</p> : null}
      </div>

      {status ? (
        <Callout tone={status.ok ? "success" : "danger"}>{status.message}</Callout>
      ) : null}
    </Panel>
  );
}
