import type { Metadata } from "next";
import Link from "next/link";
import { api } from "@/lib/api";
import { loadResource } from "@/lib/load";
import { relativeTime, formatDate, plural } from "@/lib/format";
import { SectionHeading } from "@/components/ui/panel";
import { Table, TBody, THead, Td, Th, Tr } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { CopyChip } from "@/components/ui/copy-chip";
import { EmptyState } from "@/components/ui/empty";
import { Callout } from "@/components/ui/callout";
import { buttonVariants } from "@/components/ui/button";
import { ResourceError } from "@/components/dashboard/resource-error";
import { MuteRoleForm } from "./mute-role-form";
import { WarnPolicyForm } from "./warn-policy-form";
import { CaseRow } from "./case-row";
import { LiftButton } from "./lift-button";
import { CASE_ACTIONS, CaseFiltersForm, type CaseFilters } from "./case-filters";

export const metadata: Metadata = { title: "Moderation" };

const PAGE_SIZE = 25;

export default async function ModerationPage({
  params,
  searchParams,
}: {
  params: Promise<{ guildId: string }>;
  searchParams: Promise<{
    page?: string;
    target_id?: string;
    moderator_id?: string;
    action?: string;
  }>;
}) {
  const { guildId } = await params;
  const query = await searchParams;
  const page = Math.max(1, Number(query.page) || 1);
  const offset = (page - 1) * PAGE_SIZE;
  const filters: CaseFilters = {
    target_id: query.target_id?.trim() || undefined,
    moderator_id: query.moderator_id?.trim() || undefined,
    action: CASE_ACTIONS.find((a) => a === query.action),
  };
  const filtered = Boolean(filters.target_id || filters.moderator_id || filters.action);

  const config = await loadResource(() => api.getModeration(guildId));
  if (!config.ok) {
    return <ResourceError eyebrow="Safety" title="Moderation" message={config.error} />;
  }

  const [cases, mutes, warnPolicy] = await Promise.all([
    loadResource(() => api.cases(guildId, { ...filters, limit: PAGE_SIZE, offset })),
    api.mutes(guildId).catch(() => null),
    api.getWarnPolicy(guildId).catch(() => null),
  ]);

  return (
    <div className="space-y-8">
      <SectionHeading
        eyebrow="Safety"
        title="Moderation"
        description="Set the mute role and warn escalation, edit or delete cases, and lift temp-mutes and temp-bans early."
      />

      <div className="grid items-start gap-4 lg:grid-cols-2">
        <MuteRoleForm guildId={guildId} initial={config.data} />
        {warnPolicy ? (
          <WarnPolicyForm guildId={guildId} initial={warnPolicy} />
        ) : (
          <Callout tone="danger">Could not load the warn policy.</Callout>
        )}
      </div>

      {/* active mutes */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-ink-bright">Active infractions</h2>
        {!mutes ? (
          <Callout tone="danger">Could not load active infractions.</Callout>
        ) : mutes.mutes.length === 0 ? (
          <EmptyState
            title="No active infractions"
            description="Nobody is temp-muted, temp-banned or timed out right now."
          />
        ) : (
          <Table>
            <THead>
              <tr>
                <Th className="w-20">Case</Th>
                <Th>Type</Th>
                <Th>Member</Th>
                <Th className="text-right">Ends</Th>
                <Th className="w-0" />
              </tr>
            </THead>
            <TBody>
              {mutes.mutes.map((m) => (
                <Tr key={`${m.case_number}-${m.user_id}`}>
                  <Td className="font-mono text-xs tabular-nums text-ink-faint">#{m.case_number}</Td>
                  <Td>
                    <Badge tone={m.action === "ban" ? "danger" : "idle"}>
                      {m.action === "ban" ? "temp-ban" : m.action}
                    </Badge>
                  </Td>
                  <Td>
                    <CopyChip value={m.user_id} />
                  </Td>
                  <Td className="text-right text-[0.8125rem] text-ink-muted" title={formatDate(m.expires_at)}>
                    {relativeTime(m.expires_at)}
                  </Td>
                  <Td className="text-right">
                    {m.action === "timeout" ? (
                      <span className="text-xs whitespace-nowrap text-ink-faint">Clear in Discord</span>
                    ) : (
                      <LiftButton guildId={guildId} caseNumber={m.case_number} />
                    )}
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

        <CaseFiltersForm guildId={guildId} filters={filters} />

        {!cases.ok ? (
          <Callout tone="danger">{cases.error}</Callout>
        ) : cases.data.cases.length === 0 ? (
          <EmptyCases page={page} filtered={filtered} />
        ) : (
          <Table>
            <THead>
              <tr>
                <Th className="w-20">Case</Th>
                <Th>Action</Th>
                <Th>Reason</Th>
                <Th>Member</Th>
                <Th className="text-right">When</Th>
                <Th className="w-0" />
              </tr>
            </THead>
            <TBody>
              {cases.data.cases.map((c) => (
                <CaseRow
                  key={c.case_number}
                  guildId={guildId}
                  c={c}
                  when={{
                    created: relativeTime(c.created_at),
                    createdTitle: formatDate(c.created_at),
                    expires: c.expires_at ? relativeTime(c.expires_at) : null,
                  }}
                />
              ))}
            </TBody>
          </Table>
        )}

        <div className="flex items-center justify-between pt-2">
          <span className="text-xs text-ink-faint">
            Page {page}
            {cases.ok ? ` of ${pageCount(cases.data.total)} · ${plural(cases.data.total, "case")}` : ""}
          </span>
          <div className="flex gap-2">
            <PageLink href={casesHref(guildId, filters, page - 1)} disabled={page <= 1}>
              ← Newer
            </PageLink>
            <PageLink
              href={casesHref(guildId, filters, page + 1)}
              disabled={!cases.ok || offset + cases.data.cases.length >= cases.data.total}
            >
              Older →
            </PageLink>
          </div>
        </div>
      </section>
    </div>
  );
}

function EmptyCases({ page, filtered }: { page: number; filtered: boolean }) {
  if (page > 1) {
    return <EmptyState title="No more cases" description="You've reached the end of the case log." />;
  }
  if (filtered) {
    return <EmptyState title="No matching cases" description="No cases match these filters." />;
  }
  return (
    <EmptyState
      title="No cases yet"
      description="Moderation actions taken in this server will appear here."
    />
  );
}

function pageCount(total: number): number {
  return Math.max(1, Math.ceil(total / PAGE_SIZE));
}

function casesHref(guildId: string, filters: CaseFilters, page: number): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value) params.set(key, value);
  }
  if (page > 1) params.set("page", String(page));
  const search = params.toString();
  return `/dashboard/${guildId}/moderation${search ? `?${search}` : ""}`;
}

function PageLink({
  href,
  disabled,
  children,
}: {
  href: string;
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
      href={href}
      className={buttonVariants({ variant: "secondary", size: "sm" })}
    >
      {children}
    </Link>
  );
}
