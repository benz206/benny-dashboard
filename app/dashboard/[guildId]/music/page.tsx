import type { Metadata } from "next";
import { api } from "@/lib/api";
import { loadResource } from "@/lib/load";
import { SectionHeading } from "@/components/ui/panel";
import { ResourceError } from "@/components/dashboard/resource-error";
import { MusicConsole } from "./music-console";

export const metadata: Metadata = { title: "Music" };

export default async function MusicPage({ params }: { params: Promise<{ guildId: string }> }) {
  const { guildId } = await params;
  const result = await loadResource(() => api.music(guildId));

  if (!result.ok) {
    return <ResourceError eyebrow="Live" title="Music" message={result.error} />;
  }

  return (
    <div className="max-w-2xl space-y-8">
      <SectionHeading
        eyebrow="Live"
        title="Music"
        description="What benny is playing in this server right now, and the same controls the /music commands give you. Updates every few seconds."
      />
      <MusicConsole guildId={guildId} initial={result.data} />
    </div>
  );
}
