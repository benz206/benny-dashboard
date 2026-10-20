import type { Metadata } from "next";
import Link from "next/link";
import { api } from "@/lib/api";
import { loadResource } from "@/lib/load";
import { relativeTime, formatDate } from "@/lib/format";
import { SectionHeading } from "@/components/ui/panel";
import { Table, TBody, THead, Td, Th, Tr } from "@/components/ui/table";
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
    <div className="space-y-8">
      <SectionHeading
        eyebrow="Safety"
        title="Moderation"
        description="Set the mute role, review the case log, and see who is currently muted. The case log and mutes are read-only."
      />

      <MuteRoleForm guildId={guildId} initial={config.data} />

      {/* active mutes */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-ink-bright">Active mutes</h2>
        {!mutes ? (
          <Callout tone="danger">Could not load active mutes.</Callout>
        ) : mutes.mutes.length === 0 ? (
          <EmptyState title="No active mutes" description="Nobody is muted in this server right now." />
        ) : (
          <Table>
            <THead>
              <tr>
                <Th className="w-20">Case</Th>
                <Th>Member</Th>
                <Th className="text-right">Ends</Th>
              </tr>
            </THead>
            <TBody>
              {mutes.mutes.map((m) => (
                <Tr key={`${m.case_number}-${m.user_id}`}>
                  <Td className="font-mono text-xs tabular-nums text-ink-faint">#{m.case_number}</Td>
                  <Td>
                    <CopyChip value={m.user_id} />
                  </Td>
                  <Td className="text-right text-[0.8125rem] text-ink-muted" title={formatDate(m.expires_at)}>
                    {relativeTime(m.expires_at)}
                  </Td>
                </Tr>
              ))}
            </TBody>
          </Table>
        )}
      </section>

      {/* case log */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-ink-bright">Case log</h2>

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
          <Table>
            <THead>
              <tr>
                <Th className="w-20">Case</Th>
                <Th>Action</Th>
                <Th>Reason</Th>
                <Th>Target</Th>
                <Th>Moderator</Th>
                <Th className="text-right">When</Th>
              </tr>
            </THead>
            <TBody>
              {cases.cases.map((c) => (
                <CaseRow key={c.case_number} c={c} />
              ))}
            </TBody>
          </Table>
        )}

        <div className="flex items-center justify-between pt-2">
          <span className="text-xs text-ink-faint">
            Page {page}
            {cases ? ` · ${cases.cases.length} shown` : ""}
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
    <Tr>
      <Td className="font-mono text-xs tabular-nums text-ink-faint">
        #{String(c.case_number).padStart(3, "0")}
      </Td>
      <Td>
        <span className="flex items-center gap-1.5">
          <Badge tone={actionTone(c.action_type)}>{c.action_type}</Badge>
          {c.active ? <Badge tone="online">active</Badge> : null}
        </span>
      </Td>
      <Td className="max-w-72">
        <p className="truncate text-ink-bright">{c.reason || "No reason provided."}</p>
      </Td>
      <Td>
        <CopyChip value={c.target_id} />
      </Td>
      <Td>
        <CopyChip value={c.moderator_id} />
      </Td>
      <Td className="text-right whitespace-nowrap">
        <p className="text-[0.8125rem] text-ink-muted" title={formatDate(c.created_at)}>
          {relativeTime(c.created_at)}
        </p>
        {c.expires_at ? (
          <p className="text-xs text-ink-faint">expires {relativeTime(c.expires_at)}</p>
        ) : null}
      </Td>
    </Tr>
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
