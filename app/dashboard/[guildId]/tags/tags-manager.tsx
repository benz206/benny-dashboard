"use client";

import { useMemo, useState, useTransition } from "react";
import { createTag, updateTag, removeTag } from "./actions";
import { LIMITS, validateTagContent, validateTagName } from "@/lib/validation";
import { relativeTime } from "@/lib/format";
import { Panel } from "@/components/ui/panel";
import { Field } from "@/components/ui/field";
import { Input, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import { EmptyState } from "@/components/ui/empty";
import { DiscordPreview, PreviewFrame } from "@/components/discord/discord-preview";
import { cn } from "@/components/ui/cn";
import type { TagResponse } from "@/lib/api-schema-types";

export function TagsManager({
  guildId,
  initial,
}: {
  guildId: string;
  initial: TagResponse[];
}) {
  const [tags, setTags] = useState<TagResponse[]>(
    [...initial].sort((a, b) => a.name.localeCompare(b.name)),
  );
  const [selected, setSelected] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [filter, setFilter] = useState("");

  const filtered = useMemo(
    () => tags.filter((t) => t.name.includes(filter.trim().toLowerCase())),
    [tags, filter],
  );

  function upsert(tag: TagResponse) {
    setTags((prev) => {
      const next = prev.filter((t) => t.name !== tag.name);
      next.push(tag);
      return next.sort((a, b) => a.name.localeCompare(b.name));
    });
  }

  const active = tags.find((t) => t.name === selected) ?? null;

  return (
    <div className="grid gap-5 lg:grid-cols-[280px_1fr]">
      {/* list */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <p className="eyebrow text-ink-muted">Tags · {tags.length}</p>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              setCreating(true);
              setSelected(null);
            }}
          >
            + New
          </Button>
        </div>

        <Input
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder="Filter tags…"
          aria-label="Filter tags"
          className="h-9"
        />

        <div className="max-h-[28rem] space-y-1 overflow-y-auto pr-1">
          {filtered.length === 0 ? (
            <p className="px-1 py-6 text-center text-sm text-ink-faint">
              {tags.length === 0 ? "No tags yet." : "No matches."}
            </p>
          ) : (
            filtered.map((t) => {
              const isActive = !creating && t.name === selected;
              return (
                <button
                  key={t.name}
                  onClick={() => {
                    setSelected(t.name);
                    setCreating(false);
                  }}
                  className={cn(
                    "flex w-full items-center justify-between gap-2 rounded-sm px-3 py-2 text-left transition-colors",
                    isActive
                      ? "signal-wash text-ink-bright"
                      : "text-ink-muted hover:bg-surface-2 hover:text-ink",
                  )}
                >
                  <span className="truncate font-mono text-[0.8125rem]">{t.name}</span>
                  <span className="shrink-0 font-mono text-[0.625rem] tabular-nums text-ink-faint">
                    {t.uses}×
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* editor */}
      <div>
        {creating ? (
          <TagCreate
            guildId={guildId}
            existing={tags.map((t) => t.name)}
            onCancel={() => setCreating(false)}
            onCreated={(tag) => {
              upsert(tag);
              setCreating(false);
              setSelected(tag.name);
            }}
          />
        ) : active ? (
          <TagEditor
            key={active.name}
            guildId={guildId}
            tag={active}
            onUpdated={upsert}
            onDeleted={(name) => {
              setTags((prev) => prev.filter((t) => t.name !== name));
              setSelected(null);
            }}
          />
        ) : (
          <EmptyState
            className="h-full"
            title="Select a tag"
            description="Choose a tag from the list to edit it, or create a new one."
            action={
              <Button size="sm" onClick={() => setCreating(true)}>
                Create a tag
              </Button>
            }
          />
        )}
      </div>
    </div>
  );
}

type Status = { ok: boolean; message: string } | null;

function TagCreate({
  guildId,
  existing,
  onCreated,
  onCancel,
}: {
  guildId: string;
  existing: string[];
  onCreated: (tag: TagResponse) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState("");
  const [content, setContent] = useState("");
  const [status, setStatus] = useState<Status>(null);
  const [pending, startTransition] = useTransition();

  const nameError = name ? validateTagName(name) : null;
  const dupError =
    name && existing.includes(name.trim().toLowerCase()) ? "A tag with that name exists." : null;
  const contentError = content ? validateTagContent(content) : null;
  const blocked = !name.trim() || !content.trim() || Boolean(nameError || dupError || contentError);

  function submit() {
    setStatus(null);
    startTransition(async () => {
      const res = await createTag(guildId, name.trim().toLowerCase(), content);
      if (res.ok) onCreated(res.data);
      else setStatus({ ok: false, message: res.error });
    });
  }

  return (
    <Panel index="tag / new" className="space-y-6 p-6 sm:p-8">
      <Field
        label="Name"
        hint="Lowercase letters, numbers, “_” and “-”."
        aside={`${name.length} / ${LIMITS.tagNameLength}`}
        error={nameError ?? dupError ?? undefined}
      >
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="rules"
          className="font-mono"
          autoFocus
        />
      </Field>

      <Field
        label="Content"
        hint="The TagScript response sent when the tag is invoked."
        aside={`${content.length} / ${LIMITS.tagContentLength}`}
        error={contentError ?? undefined}
      >
        <Textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Read the rules in {channel}."
          rows={6}
        />
      </Field>

      <PreviewFrame label="Response preview">
        <DiscordPreview content={content} />
      </PreviewFrame>

      {status ? <Callout tone="danger">{status.message}</Callout> : null}

      <div className="flex items-center justify-end gap-2 border-t border-line pt-5">
        <Button variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button onClick={submit} disabled={pending || blocked}>
          {pending ? "Creating…" : "Create tag"}
        </Button>
      </div>
    </Panel>
  );
}

function TagEditor({
  guildId,
  tag,
  onUpdated,
  onDeleted,
}: {
  guildId: string;
  tag: TagResponse;
  onUpdated: (tag: TagResponse) => void;
  onDeleted: (name: string) => void;
}) {
  const [content, setContent] = useState(tag.content);
  const [status, setStatus] = useState<Status>(null);
  const [confirming, setConfirming] = useState(false);
  const [pending, startTransition] = useTransition();
  const [deleting, startDelete] = useTransition();

  const contentError = content ? validateTagContent(content) : "Content is required.";
  const dirty = content !== tag.content;

  function save() {
    setStatus(null);
    startTransition(async () => {
      const res = await updateTag(guildId, tag.name, content);
      if (res.ok) {
        onUpdated(res.data);
        setStatus({ ok: true, message: "Tag saved." });
      } else {
        setStatus({ ok: false, message: res.error });
      }
    });
  }

  function destroy() {
    setStatus(null);
    startDelete(async () => {
      const res = await removeTag(guildId, tag.name);
      if (res.ok) onDeleted(tag.name);
      else {
        setStatus({ ok: false, message: res.error });
        setConfirming(false);
      }
    });
  }

  return (
    <Panel index="tag / edit" className="space-y-6 p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-mono text-lg text-ink-bright">{tag.name}</h3>
        <div className="flex items-center gap-4 font-mono text-[0.6875rem] text-ink-faint">
          <span>{tag.uses} uses</span>
          <span>created {relativeTime(tag.created_at)}</span>
        </div>
      </div>

      <Field
        label="Content"
        aside={`${content.length} / ${LIMITS.tagContentLength}`}
        error={dirty && content && validateTagContent(content) ? validateTagContent(content)! : undefined}
      >
        <Textarea value={content} onChange={(e) => setContent(e.target.value)} rows={8} />
      </Field>

      <PreviewFrame label="Response preview">
        <DiscordPreview content={content} />
      </PreviewFrame>

      <p className="font-mono text-[0.6875rem] text-ink-faint">
        owner {tag.owner_id}
      </p>

      {status ? (
        <Callout tone={status.ok ? "success" : "danger"}>{status.message}</Callout>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
        {confirming ? (
          <div className="flex items-center gap-2">
            <span className="text-sm text-danger">Delete this tag?</span>
            <Button variant="danger" size="sm" onClick={destroy} disabled={deleting}>
              {deleting ? "Deleting…" : "Confirm"}
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setConfirming(false)}>
              Cancel
            </Button>
          </div>
        ) : (
          <Button variant="danger" size="sm" onClick={() => setConfirming(true)}>
            Delete
          </Button>
        )}

        <Button onClick={save} disabled={pending || !dirty || Boolean(contentError)}>
          {pending ? "Saving…" : "Save tag"}
        </Button>
      </div>
    </Panel>
  );
}
