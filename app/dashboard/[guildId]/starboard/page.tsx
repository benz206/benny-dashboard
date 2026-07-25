import type { Metadata } from "next";
import { api } from "@/lib/api";
import { loadResource } from "@/lib/load";
import { SectionHeading } from "@/components/ui/panel";
import { ResourceError } from "@/components/dashboard/resource-error";
import { StarboardForm } from "./starboard-form";

export const metadata: Metadata = { title: "Starboard" };

export default async function StarboardPage({
  params,
}: {
  params: Promise<{ guildId: string }>;
}) {
  const { guildId } = await params;
  const result = await loadResource(() => api.getStarboard(guildId));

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
    </div>
  );
}
