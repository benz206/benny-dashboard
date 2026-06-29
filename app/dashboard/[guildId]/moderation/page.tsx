import type { Metadata } from "next";
import Link from "next/link";
import { api } from "@/lib/api";
import { loadResource } from "@/lib/load";
import { relativeTime, formatDate } from "@/lib/format";
import { SectionHeading, Panel } from "@/components/ui/panel";
import { Badge } from "@/components/ui/badge";
import { CopyChip } from "@/components/ui/copy-chip";
import { EmptyState } from "@/components/ui/empty";
import { Callout } from "@/components/ui/callout";
import { buttonVariants } from "@/components/ui/button";
import { ResourceError } from "@/components/dashboard/resource-error";
import { MuteRoleForm } from "./mute-role-form";
import type { Case } from "@/lib/api-schema-types";

export const metadata: Metadata = { title: "Moderation" };

const PAGE_SIZE = 25;

export default async function ModerationPage({
  params,
  searchParams,
}: {
  params: Promise<{ guildId: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { guildId } = await params;
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);
  const offset = (page - 1) * PAGE_SIZE;

  const config = await loadResource(() => api.getModeration(guildId));
  if (!config.ok) {
    return <ResourceError eyebrow="Safety" title="Moderation" message={config.error} />;
  }

  const [cases, mutes] = await Promise.all([
    api.cases(guildId, PAGE_SIZE, offset).catch(() => null),
    api.mutes(guildId).catch(() => null),
  ]);

  return (
    <div className="space-y-10">
      <SectionHeading
        eyebrow="Safety"
        title="Moderation"
        description="Set the mute role, review the case log, and see who is currently muted. The case log and mutes are read-only."
      />

      <MuteRoleForm guildId={guildId} initial={config.data} />

      {/* active mutes */}
      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <h3 className="eyebrow text-ink-muted">Active mutes</h3>
          <hr className="rule-fade flex-1" />
        </div>
        {!mutes ? (
          <Callout tone="danger">Could not load active mutes.</Callout>
        ) : mutes.mutes.length === 0 ? (
          <EmptyState title="No active mutes" description="Nobody is muted in this server right now." />
        ) : (
          <ul className="grid gap-2 sm:grid-cols-2">
            {mutes.mutes.map((m) => (
              <li
                key={`${m.case_number}-${m.user_id}`}
                className="panel flex items-center justify-between gap-3 px-4 py-3"
              >
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs text-ink-faint">#{m.case_number}</span>
                  <CopyChip value={m.user_id} />
                </div>
                <span className="text-right font-mono text-xs text-ink-muted">
                  ends {relativeTime(m.expires_at)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* case log */}
      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <h3 className="eyebrow text-ink-muted">Case log</h3>
          <hr className="rule-fade flex-1" />
        </div>

        {!cases ? (
          <Callout tone="danger">Could not load the case log.</Callout>
        ) : cases.cases.length === 0 ? (
          <EmptyState
            title={page > 1 ? "No more cases" : "No cases yet"}
            description={
              page > 1
                ? "You've reached the end of the case log."
                : "Moderation actions taken in this server will appear here."
            }
          />
        ) : (
          <div className="space-y-2">
            {cases.cases.map((c) => (
              <CaseRow key={c.case_number} c={c} />
            ))}
          </div>
        )}

        <div className="flex items-center justify-between pt-2">
          <span className="font-mono text-xs text-ink-faint">
            page {page}
            {cases ? ` · showing ${cases.cases.length}` : ""}
          </span>
          <div className="flex gap-2">
            <PageLink guildId={guildId} page={page - 1} disabled={page <= 1}>
              ← Newer
            </PageLink>
            <PageLink
              guildId={guildId}
              page={page + 1}
              disabled={!cases || cases.cases.length < PAGE_SIZE}
            >
              Older →
            </PageLink>
          </div>
        </div>
      </section>
    </div>
  );
}

function actionTone(action: string): "danger" | "idle" | "online" | "neutral" {
  const a = action.toLowerCase();
  if (a.includes("ban") && !a.startsWith("un")) return "danger";
  if (a.startsWith("un")) return "online";
  if (a.includes("kick") || a.includes("mute") || a.includes("timeout")) return "idle";
  return "neutral";
}

function CaseRow({ c }: { c: Case }) {
  return (
    <Panel className="grid gap-3 p-4 md:grid-cols-[auto_1fr_auto] md:items-center">
      <div className="flex items-center gap-3">
        <span className="font-mono text-sm tabular-nums text-ink-faint">
          #{String(c.case_number).padStart(3, "0")}
        </span>
        <Badge tone={actionTone(c.action_type)}>{c.action_type}</Badge>
        {c.active ? <Badge tone="online">active</Badge> : null}
      </div>

      <div className="min-w-0 space-y-1.5">
        <p className="truncate text-sm text-ink">{c.reason || "No reason provided."}</p>
        <div className="flex flex-wrap items-center gap-2 text-[0.6875rem] text-ink-faint">
          <span className="font-mono">target</span>
          <CopyChip value={c.target_id} />
          <span className="font-mono">by</span>
          <CopyChip value={c.moderator_id} />
        </div>
      </div>

      <div className="text-left md:text-right">
        <p className="font-mono text-xs text-ink-muted" title={formatDate(c.created_at)}>
          {relativeTime(c.created_at)}
        </p>
        {c.expires_at ? (
          <p className="font-mono text-[0.625rem] text-ink-faint">
            expires {relativeTime(c.expires_at)}
          </p>
        ) : null}
      </div>
    </Panel>
  );
}

function PageLink({
  guildId,
  page,
  disabled,
  children,
}: {
  guildId: string;
  page: number;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  if (disabled) {
    return (
      <span className={buttonVariants({ variant: "ghost", size: "sm", className: "opacity-40" })}>
        {children}
      </span>
    );
  }
  return (
    <Link
      href={`/dashboard/${guildId}/moderation?page=${page}`}
      className={buttonVariants({ variant: "secondary", size: "sm" })}
    >
      {children}
    </Link>
  );
}
