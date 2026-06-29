import type { Metadata } from "next";
import { api } from "@/lib/api";
import { loadResource } from "@/lib/load";
import { SectionHeading } from "@/components/ui/panel";
import { ResourceError } from "@/components/dashboard/resource-error";
import { PrefixesForm } from "./prefixes-form";

export const metadata: Metadata = { title: "Prefixes" };

export default async function PrefixesPage({
  params,
}: {
  params: Promise<{ guildId: string }>;
}) {
  const { guildId } = await params;
  const result = await loadResource(() => api.getPrefixes(guildId));

  if (!result.ok) {
    return <ResourceError eyebrow="General" title="Prefixes" message={result.error} />;
  }

  return (
    <div className="max-w-2xl space-y-8">
      <SectionHeading
        eyebrow="General"
        title="Command prefixes"
        description="The character sequences that trigger benny's text commands in this server."
      />
      <PrefixesForm guildId={guildId} initial={result.data.prefixes} />
    </div>
  );
}
