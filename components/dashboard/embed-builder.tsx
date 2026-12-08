"use client";

import { useId, useState } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import { Field } from "@/components/ui/field";
import { Input, MonoInput, Textarea } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import {
  EMBED_LIMITS,
  colorToHex,
  embedLength,
  hexToColor,
  type EmbedDraft,
  type EmbedDraftField,
  type EmbedErrors,
} from "@/lib/embed";

function count(text: string, max: number): string {
  return `${text.length}/${max}`;
}

/** Structured editor for the embed keys the bot reads. Controlled by the parent. */
export function EmbedBuilder({
  draft,
  errors,
  onChange,
}: {
  draft: EmbedDraft;
  errors: EmbedErrors;
  onChange: (next: EmbedDraft) => void;
}) {
  function set(patch: Partial<EmbedDraft>) {
    onChange({ ...draft, ...patch });
  }

  function setField(index: number, patch: Partial<EmbedDraftField>) {
    set({ fields: draft.fields.map((f, i) => (i === index ? { ...f, ...patch } : f)) });
  }

  function moveField(index: number, to: number) {
    const fields = [...draft.fields];
    const [moved] = fields.splice(index, 1);
    fields.splice(to, 0, moved);
    set({ fields });
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          label="Author name"
          aside={count(draft.authorName, EMBED_LIMITS.author)}
          error={errors.author ?? undefined}
        >
          <Input value={draft.authorName} onChange={(e) => set({ authorName: e.target.value })} />
        </Field>
        <Field label="Author icon URL">
          <MonoInput
            value={draft.authorIcon}
            onChange={(e) => set({ authorIcon: e.target.value })}
            placeholder="https://…"
          />
        </Field>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          label="Title"
          aside={count(draft.title, EMBED_LIMITS.title)}
          error={errors.title ?? undefined}
        >
          <Input value={draft.title} onChange={(e) => set({ title: e.target.value })} />
        </Field>
        <Field label="Title link" hint="Optional. Makes the title a link.">
          <MonoInput
            value={draft.url}
            onChange={(e) => set({ url: e.target.value })}
            placeholder="https://…"
          />
        </Field>
      </div>

      <Field
        label="Description"
        aside={count(draft.description, EMBED_LIMITS.description)}
        error={errors.description ?? undefined}
      >
        <Textarea
          value={draft.description}
          onChange={(e) => set({ description: e.target.value })}
          rows={4}
        />
      </Field>

      <ColorField color={draft.color} onChange={(color) => set({ color })} />

      <Field
        label="Fields"
        group
        aside={`${draft.fields.length}/${EMBED_LIMITS.fields}`}
        error={errors.fields ?? undefined}
      >
        <div className="space-y-2">
          {draft.fields.length > 0 ? (
            <ol className="space-y-2">
              {draft.fields.map((f, i) => {
                const fieldErrors = errors.fieldErrors[i];
                const n = i + 1;
                return (
                  <li key={i} className="space-y-3 rounded-md border border-line bg-canvas p-3">
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-mono text-xs tabular-nums text-ink-faint">field {n}</span>
                      <span className="flex items-center gap-1">
                        <label className="mr-2 flex items-center gap-2 text-[0.8125rem] text-ink-muted">
                          Inline
                          <Switch
                            checked={f.inline}
                            onCheckedChange={(inline) => setField(i, { inline })}
                            label={`Field ${n} inline`}
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() => moveField(i, i - 1)}
                          disabled={i === 0}
                          aria-label={`Move field ${n} up`}
                          className="grid size-6 place-items-center rounded-xs text-ink-faint transition-colors hover:bg-surface-2 hover:text-ink-bright disabled:opacity-40"
                        >
                          <ArrowUp className="size-3.5" aria-hidden />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveField(i, i + 1)}
                          disabled={i === draft.fields.length - 1}
                          aria-label={`Move field ${n} down`}
                          className="grid size-6 place-items-center rounded-xs text-ink-faint transition-colors hover:bg-surface-2 hover:text-ink-bright disabled:opacity-40"
                        >
                          <ArrowDown className="size-3.5" aria-hidden />
                        </button>
                        <button
                          type="button"
                          onClick={() => set({ fields: draft.fields.filter((_, j) => j !== i) })}
                          aria-label={`Remove field ${n}`}
                          className="grid size-6 place-items-center rounded-xs text-ink-faint transition-colors hover:bg-surface-2 hover:text-danger"
                        >
                          ×
                        </button>
                      </span>
                    </div>
                    <Field
                      label={`Field ${n} name`}
                      aside={count(f.name, EMBED_LIMITS.fieldName)}
                      error={fieldErrors.name ?? undefined}
                    >
                      <Input value={f.name} onChange={(e) => setField(i, { name: e.target.value })} />
                    </Field>
                    <Field
                      label={`Field ${n} value`}
                      aside={count(f.value, EMBED_LIMITS.fieldValue)}
                      error={fieldErrors.value ?? undefined}
                    >
                      <Textarea
                        value={f.value}
                        onChange={(e) => setField(i, { value: e.target.value })}
                        rows={2}
                        className="min-h-16"
                      />
                    </Field>
                  </li>
                );
              })}
            </ol>
          ) : null}
          <Button
            variant="secondary"
            size="sm"
            onClick={() => set({ fields: [...draft.fields, { name: "", value: "", inline: false }] })}
            disabled={draft.fields.length >= EMBED_LIMITS.fields}
          >
            Add field
          </Button>
        </div>
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Thumbnail URL" hint="Small image in the top-right corner.">
          <MonoInput
            value={draft.thumbnail}
            onChange={(e) => set({ thumbnail: e.target.value })}
            placeholder="https://…"
          />
        </Field>
        <Field label="Image URL" hint="Large image under the fields.">
          <MonoInput
            value={draft.image}
            onChange={(e) => set({ image: e.target.value })}
            placeholder="https://…"
          />
        </Field>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          label="Footer"
          aside={count(draft.footer, EMBED_LIMITS.footer)}
          error={errors.footer ?? undefined}
        >
          <Input value={draft.footer} onChange={(e) => set({ footer: e.target.value })} />
        </Field>
        <Field label="Footer icon URL">
          <MonoInput
            value={draft.footerIcon}
            onChange={(e) => set({ footerIcon: e.target.value })}
            placeholder="https://…"
          />
        </Field>
      </div>

      <Field label="Timestamp" hint="Optional. A fixed date and time shown in the footer, in each reader's time zone.">
        <Input
          type="datetime-local"
          value={toLocalInput(draft.timestamp)}
          onChange={(e) => set({ timestamp: e.target.value ? new Date(e.target.value).toISOString() : "" })}
          className="max-w-60"
        />
      </Field>

      <p
        className={
          errors.total ? "text-[0.8125rem] text-danger" : "font-mono text-xs tabular-nums text-ink-faint"
        }
      >
        {errors.total ?? `${embedLength(draft)}/${EMBED_LIMITS.total} characters in total`}
      </p>
    </div>
  );
}

/** An ISO instant as a `datetime-local` value ("YYYY-MM-DDTHH:mm" in local time). */
function toLocalInput(iso: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

/** Color picker plus hex text box. A half-typed hex stays local until it parses. */
function ColorField({ color, onChange }: { color: number | null; onChange: (color: number | null) => void }) {
  const hexId = useId();
  const [draft, setDraft] = useState<string | null>(null);
  const hex = color === null ? "" : colorToHex(color);

  function typeHex(value: string) {
    if (!value.trim()) {
      setDraft(null);
      onChange(null);
      return;
    }
    const parsed = hexToColor(value);
    if (parsed === null) {
      setDraft(value);
      return;
    }
    setDraft(null);
    onChange(parsed);
  }

  return (
    <Field
      label="Color"
      hint="The stripe down the embed's left edge. Leave blank for Discord's default."
      error={draft === null ? undefined : "Use a 6-digit hex color like #f38ba8."}
    >
      <div className="flex items-center gap-2">
        <Input
          type="color"
          value={hex || "#000000"}
          onChange={(e) => typeHex(e.target.value)}
          className="w-12 shrink-0 cursor-pointer p-1"
        />
        <MonoInput
          id={hexId}
          aria-label="Hex color"
          value={draft ?? hex}
          onChange={(e) => typeHex(e.target.value)}
          onBlur={() => setDraft(null)}
          placeholder="#f38ba8"
          className="max-w-36"
        />
      </div>
    </Field>
  );
}
