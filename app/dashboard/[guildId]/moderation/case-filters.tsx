import Form from "next/form";
import Link from "next/link";
import { Field } from "@/components/ui/field";
import { MonoInput, Select } from "@/components/ui/input";
import { Button, buttonVariants } from "@/components/ui/button";
import type { CaseAction } from "@/lib/api-schema-types";

export const CASE_ACTIONS: CaseAction[] = [
  "warn",
  "kick",
  "ban",
  "unban",
  "mute",
  "unmute",
  "timeout",
  "untimeout",
  "tempban",
  "softban",
];

export type CaseFilters = { target_id?: string; moderator_id?: string; action?: CaseAction };

/** Case-log filters as a GET form, so a filtered view is a shareable URL. */
export function CaseFiltersForm({ guildId, filters }: { guildId: string; filters: CaseFilters }) {
  const active = Boolean(filters.target_id || filters.moderator_id || filters.action);
  return (
    <Form
      action={`/dashboard/${guildId}/moderation`}
      className="grid items-end gap-3 sm:grid-cols-[1fr_1fr_10rem_auto]"
    >
      <Field label="Member id">
        <MonoInput
          name="target_id"
          defaultValue={filters.target_id}
          inputMode="numeric"
          placeholder="Any"
        />
      </Field>
      <Field label="Moderator id">
        <MonoInput
          name="moderator_id"
          defaultValue={filters.moderator_id}
          inputMode="numeric"
          placeholder="Any"
        />
      </Field>
      <Field label="Action">
        <Select name="action" defaultValue={filters.action ?? ""}>
          <option value="">Any</option>
          {CASE_ACTIONS.map((action) => (
            <option key={action} value={action}>
              {action}
            </option>
          ))}
        </Select>
      </Field>
      <div className="flex gap-2">
        <Button type="submit" variant="secondary">
          Filter
        </Button>
        {active ? (
          <Link
            href={`/dashboard/${guildId}/moderation`}
            className={buttonVariants({ variant: "ghost" })}
          >
            Clear
          </Link>
        ) : null}
      </div>
    </Form>
  );
}
