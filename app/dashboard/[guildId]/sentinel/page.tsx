import type { Metadata } from "next";
import { api } from "@/lib/api";
import { loadResource } from "@/lib/load";
import { SectionHeading } from "@/components/ui/panel";
import { ResourceError } from "@/components/dashboard/resource-error";
import { SentinelForm } from "./sentinel-form";

export const metadata: Metadata = { title: "Sentinel" };

export default async function SentinelPage({
  params,
}: {
  params: Promise<{ guildId: string }>;
}) {
  const { guildId } = await params;
  const result = await loadResource(() => api.getSentinel(guildId));

  if (!result.ok) {
    return <ResourceError eyebrow="Safety" title="Sentinel" message={result.error} />;
  }

  return (
    <div className="max-w-2xl space-y-8">
      <SectionHeading
        eyebrow="Safety"
        title="Sentinel"
        description="benny's toxicity filter. Tune per-category thresholds, decide whether to delete flagged messages, and clean up display names with decancer."
      />
      <SentinelForm guildId={guildId} initial={result.data} />
    </div>
  );
}
