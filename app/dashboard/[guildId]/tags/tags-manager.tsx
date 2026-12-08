"use client";

import { useMemo, useState, useTransition, type ReactNode } from "react";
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
import { useAdvancedMode } from "@/components/dashboard/advanced-mode";
import { ActionError } from "@/components/dashboard/action-error";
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
          <h2 className="text-sm font-semibold text-ink-bright">
            Tags <span className="ml-1 font-normal text-ink-faint">{tags.length}</span>
          </h2>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              setCreating(true);
              setSelected(null);
            }}
          >
            New tag
          </Button>
        </div>

        <Input
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder="Filter tags…"
          aria-label="Filter tags"
          className="h-9"
        />

        <div className="panel max-h-[28rem] space-y-0.5 overflow-y-auto p-1.5">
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
                    "flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left transition-colors",
                    isActive
                      ? "bg-surface-2 text-ink-bright"
                      : "text-ink-muted hover:bg-surface-2/50 hover:text-ink-bright",
                  )}
                >
                  <span className={cn("size-2 shrink-0 rounded-[3px]", tagColor(t.name))} />
                  <span className="min-w-0 flex-1 truncate font-mono text-[0.8125rem]">{t.name}</span>
                  <span className="shrink-0 text-xs tabular-nums text-ink-faint">
                    {t.uses.toLocaleString()}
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

const TAG_COLORS = [
  "bg-ctp-rosewater",
  "bg-ctp-flamingo",
  "bg-ctp-pink",
  "bg-ctp-mauve",
  "bg-ctp-red",
  "bg-ctp-maroon",
  "bg-ctp-peach",
  "bg-ctp-yellow",
  "bg-ctp-green",
  "bg-ctp-teal",
  "bg-ctp-sky",
  "bg-ctp-sapphire",
  "bg-ctp-blue",
  "bg-ctp-lavender",
];

function tagColor(name: string): string {
  let hash = 0;
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) | 0;
  return TAG_COLORS[Math.abs(hash) % TAG_COLORS.length];
}

type Status = { ok: boolean; message: ReactNode } | null;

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
  const { advanced } = useAdvancedMode();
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
      if (res.ok) {
        onCreated(res.data);
      } else {
        setStatus({
          ok: false,
          message: <ActionError guildId={guildId} error={res.error} needsPower={res.needsPower} />,
        });
      }
    });
  }

  return (
    <Panel title="New tag" className="space-y-5 p-6">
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
        label={advanced ? "Content" : "What benny replies"}
        hint={
          advanced
            ? "The TagScript response sent when the tag is invoked."
            : "Sent when someone uses the tag."
        }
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
  const { advanced } = useAdvancedMode();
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
    <Panel title="Edit tag" className="space-y-5 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-mono text-lg text-ink-bright">{tag.name}</h3>
        <div className="flex items-center gap-4 font-mono text-[0.6875rem] text-ink-faint">
          <span>{tag.uses} uses</span>
          <span>created {relativeTime(tag.created_at)}</span>
        </div>
      </div>

      <Field
        label={advanced ? "Content" : "What benny replies"}
        aside={`${content.length} / ${LIMITS.tagContentLength}`}
        error={dirty && content && validateTagContent(content) ? validateTagContent(content)! : undefined}
      >
        <Textarea value={content} onChange={(e) => setContent(e.target.value)} rows={8} />
      </Field>

      <PreviewFrame label="Response preview">
        <DiscordPreview content={content} />
      </PreviewFrame>

      {advanced ? (
        <p className="font-mono text-[0.6875rem] text-ink-faint">
          owner {tag.owner_id}
        </p>
      ) : null}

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
