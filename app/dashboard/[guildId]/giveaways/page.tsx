import type { Metadata } from "next";
import { api } from "@/lib/api";
import { loadResource } from "@/lib/load";
import { formatDate, relativeTime } from "@/lib/format";
import { SectionHeading } from "@/components/ui/panel";
import { Table, TBody, THead, Td, Th, Tr } from "@/components/ui/table";
import { CopyChip } from "@/components/ui/copy-chip";
import { EmptyState } from "@/components/ui/empty";
import { ResourceError } from "@/components/dashboard/resource-error";
import type { Giveaway } from "@/lib/api-schema-types";
import { ArrowUpRight } from "lucide-react";
import { ChannelName } from "@/components/dashboard/directory";
import { EndGiveawayButton } from "./end-button";
import { RerollButton } from "./reroll-button";
import { StartGiveawayForm } from "./start-form";

export const metadata: Metadata = { title: "Giveaways" };

export default async function GiveawaysPage({
  params,
}: {
  params: Promise<{ guildId: string }>;
}) {
  const { guildId } = await params;
  const result = await loadResource(() => api.giveaways(guildId));

  if (!result.ok) {
    return <ResourceError eyebrow="Engagement" title="Giveaways" message={result.error} />;
  }

  const { giveaways } = result.data;
  const running = giveaways.filter((g) => !g.ended);
  const finished = giveaways.filter((g) => g.ended);

  return (
    <div className="space-y-8">
      <SectionHeading
        eyebrow="Engagement"
        title="Giveaways"
        description="Every giveaway in this server with its live entry count. Start one here or with /giveaway, end a running one early, or reroll a finished one."
      />

      <StartGiveawayForm guildId={guildId} />

      {giveaways.length === 0 ? (
        <EmptyState
          title="No giveaways yet"
          description="Start one above, or run /giveaway start in the server."
        />
      ) : (
        <>
          <Section guildId={guildId} title="Running" empty="Nothing running right now." items={running} />
          <Section guildId={guildId} title="Finished" empty="No finished giveaways." items={finished} />
        </>
      )}
    </div>
  );
}

function Section({
  guildId,
  title,
  empty,
  items,
}: {
  guildId: string;
  title: string;
  empty: string;
  items: Giveaway[];
}) {
  return (
    <section className="space-y-3">
      <h2 className="text-sm font-semibold text-ink-bright">{title}</h2>
      {items.length === 0 ? (
        <p className="text-sm text-ink-faint">{empty}</p>
      ) : (
        <Table>
          <THead>
            <tr>
              <Th>Prize</Th>
              <Th>Channel</Th>
              <Th>Winners</Th>
              <Th>Host</Th>
              <Th className="text-right">Entries</Th>
              <Th className="text-right">{title === "Running" ? "Ends" : "Ended"}</Th>
              <Th className="w-0" />
            </tr>
          </THead>
          <TBody>
            {items.map((g) => (
              <GiveawayRow key={g.id} guildId={guildId} g={g} />
            ))}
          </TBody>
        </Table>
      )}
    </section>
  );
}

function GiveawayRow({ guildId, g }: { guildId: string; g: Giveaway }) {
  return (
    <Tr>
      <Td className="max-w-72">
        <a
          href={`https://discord.com/channels/${guildId}/${g.channel_id}/${g.message_id}`}
          target="_blank"
          rel="noreferrer"
          className="group/link inline-flex max-w-full items-center gap-1.5 font-medium text-ink-bright hover:text-signal"
        >
          <span className="truncate">{g.prize}</span>
          <ArrowUpRight className="size-3.5 shrink-0 text-ink-faint group-hover/link:text-signal" aria-hidden />
        </a>
      </Td>
      <Td className="whitespace-nowrap text-[0.8125rem]">
        <ChannelName id={g.channel_id} />
      </Td>
      <Td className="tabular-nums text-ink-muted">{g.winners}</Td>
      <Td>
        <CopyChip value={g.host_id} />
      </Td>
      <Td className="text-right tabular-nums text-ink-bright">{g.entries.toLocaleString()}</Td>
      <Td className="text-right whitespace-nowrap text-[0.8125rem] text-ink-muted" title={formatDate(g.ends_at)}>
        {relativeTime(g.ends_at)}
      </Td>
      <Td className="text-right">
        {g.ended ? (
          <RerollButton guildId={guildId} id={g.id} />
        ) : (
          <EndGiveawayButton guildId={guildId} id={g.id} />
        )}
      </Td>
    </Tr>
  );
}
