import type { Metadata } from "next";
import { api, type GuildPremium } from "@/lib/api";
import { loadResource } from "@/lib/load";
import { powerStatus } from "@/lib/premium";
import { Panel, SectionHeading } from "@/components/ui/panel";
import { Badge, StatusDot } from "@/components/ui/badge";
import { Table, TBody, THead, Th, Td, Tr } from "@/components/ui/table";
import { ResourceError } from "@/components/dashboard/resource-error";
import { BoostPanel } from "./boost-button";

export const metadata: Metadata = { title: "Premium" };

const LIMIT_ROWS: { key: keyof GuildPremium["limits"]; label: string }[] = [
  { key: "prefixes", label: "Command prefixes" },
  { key: "autoroles", label: "Autoroles" },
  { key: "level_rewards", label: "Level rewards" },
  { key: "tags", label: "Tags" },
  { key: "music_queue", label: "Music queue" },
];

export default async function PremiumPage({ params }: { params: Promise<{ guildId: string }> }) {
  const { guildId } = await params;
  const [premium, me] = await Promise.all([
    loadResource(() => api.guildPremium(guildId)),
    loadResource(() => api.me()),
  ]);

  if (!premium.ok) {
    return <ResourceError eyebrow="Premium" title="Premium" message={premium.error} />;
  }

  const status = powerStatus(premium.data);
  const { limits, free_limits, premium_limits } = premium.data;

  return (
    <div className="max-w-2xl space-y-8">
      <SectionHeading
        eyebrow="Premium"
        title="Premium"
        description="Spend a server token to power this server for 30 days. Powered servers get higher limits and logging filters."
      />

      <Panel className="space-y-5 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <p className="text-sm font-semibold text-ink-bright">Status</p>
            <p className="text-[0.8125rem] text-ink-muted">{status.detail}</p>
          </div>
          <Badge tone={status.tone}>
            <StatusDot state={status.tone === "neutral" ? "off" : status.tone} className="size-1.5" />
            {status.label}
          </Badge>
        </div>
        <div className="rule-fade" />
        <BoostPanel guildId={guildId} tokens={me.ok ? me.data.tokens : null} />
      </Panel>

      <section className="space-y-2.5">
        <h2 className="text-sm font-semibold text-ink-bright">Limits</h2>
        <Table>
          <THead>
            <tr>
              <Th>Limit</Th>
              <Th className="text-right">Now</Th>
              <Th className="text-right">Free</Th>
              <Th className="text-right">Powered</Th>
            </tr>
          </THead>
          <TBody>
            {LIMIT_ROWS.map(({ key, label }) => (
              <Tr key={key}>
                <Td className="text-ink-bright">{label}</Td>
                <Td className="text-right font-medium tabular-nums text-ink-bright">{limits[key]}</Td>
                <Td className="text-right tabular-nums text-ink-muted">{free_limits[key]}</Td>
                <Td className="text-right tabular-nums text-ink-muted">{premium_limits[key]}</Td>
              </Tr>
            ))}
            <Tr>
              <Td className="text-ink-bright">Logging filters</Td>
              <Td className="text-right font-medium text-ink-bright">
                {premium.data.active ? "Available" : "Not available"}
              </Td>
              <Td className="text-right text-ink-muted">—</Td>
              <Td className="text-right text-ink-muted">Events and channels</Td>
            </Tr>
          </TBody>
        </Table>
      </section>
    </div>
  );
}
