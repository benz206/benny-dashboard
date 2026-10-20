import type { Metadata } from "next";
import { api } from "@/lib/api";
import { loadResource } from "@/lib/load";
import { SectionHeading } from "@/components/ui/panel";
import { ResourceError } from "@/components/dashboard/resource-error";
import { StarboardForm } from "./starboard-form";
import { ArrowUpRight } from "lucide-react";
import { Callout } from "@/components/ui/callout";
import { CopyChip } from "@/components/ui/copy-chip";
import { EmptyState } from "@/components/ui/empty";
import { buttonVariants } from "@/components/ui/button";
import { Table, TBody, THead, Td, Th, Tr } from "@/components/ui/table";

export const metadata: Metadata = { title: "Starboard" };

export default async function StarboardPage({
  params,
}: {
  params: Promise<{ guildId: string }>;
}) {
  const { guildId } = await params;
  const result = await loadResource(() => api.getStarboard(guildId));
  const posts = result.ok ? await api.starboardPosts(guildId, 10).catch(() => null) : null;

  if (!result.ok) {
    return <ResourceError eyebrow="Engagement" title="Starboard" message={result.error} />;
  }

  return (
    <div className="max-w-2xl space-y-8">
      <SectionHeading
        eyebrow="Engagement"
        title="Starboard"
        description="Pick the emoji, the threshold and the channel. Messages that clear the bar get mirrored, and are removed again if the count drops back below it."
      />
      <StarboardForm guildId={guildId} initial={result.data} />

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-ink-bright">Top posts</h2>
        {!posts ? (
          <Callout tone="danger">Could not load starboard posts.</Callout>
        ) : posts.posts.length === 0 ? (
          <EmptyState
            title="Nothing starred yet"
            description="Messages that reach the threshold show up here, most stars first."
          />
        ) : (
          <Table>
            <THead>
              <tr>
                <Th className="w-14 text-right">#</Th>
                <Th>Original message</Th>
                <Th className="text-right">Stars</Th>
                <Th className="w-0" />
              </tr>
            </THead>
            <TBody>
              {posts.posts.map((post, i) => (
                <Tr key={post.message_id}>
                  <Td className="text-right tabular-nums text-ink-faint">{i + 1}</Td>
                  <Td>
                    <CopyChip value={post.message_id} />
                  </Td>
                  <Td className="text-right tabular-nums font-medium text-ink-bright">
                    {result.data.emoji} {post.star_count}
                  </Td>
                  <Td className="text-right">
                    {result.data.channel_id ? (
                      <a
                        href={`https://discord.com/channels/${guildId}/${result.data.channel_id}/${post.starboard_message_id}`}
                        target="_blank"
                        rel="noreferrer"
                        className={buttonVariants({ variant: "ghost", size: "sm" })}
                      >
                        Open <ArrowUpRight className="size-3.5" aria-hidden />
                      </a>
                    ) : null}
                  </Td>
                </Tr>
              ))}
            </TBody>
          </Table>
        )}
      </section>
    </div>
  );
}
