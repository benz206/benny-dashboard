import type { Metadata } from "next";
import { api } from "@/lib/api";
import { loadResource } from "@/lib/load";
import { SectionHeading } from "@/components/ui/panel";
import { ResourceError } from "@/components/dashboard/resource-error";
import { AutomodForm } from "./automod-form";

export const metadata: Metadata = { title: "Automod" };

export default async function AutomodPage({ params }: { params: Promise<{ guildId: string }> }) {
  const { guildId } = await params;
  const result = await loadResource(() => api.getAutomod(guildId));

  if (!result.ok) {
    return <ResourceError eyebrow="Safety" title="Automod" message={result.error} />;
  }

  return (
    <div className="max-w-2xl space-y-8">
      <SectionHeading
        eyebrow="Safety"
        title="Automod"
        description="Invite and link filters, mention and spam limits, and anti-raid. Automod runs before Sentinel and acts on structure rather than tone."
      />
      <AutomodForm guildId={guildId} initial={result.data} />
    </div>
  );
}
