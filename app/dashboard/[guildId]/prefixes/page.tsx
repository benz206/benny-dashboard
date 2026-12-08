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
  const [result, premium] = await Promise.all([
    loadResource(() => api.getPrefixes(guildId)),
    loadResource(() => api.guildPremium(guildId)),
  ]);

  if (!result.ok) {
    return <ResourceError eyebrow="General" title="Prefixes" message={result.error} />;
  }
  if (!premium.ok) {
    return <ResourceError eyebrow="General" title="Prefixes" message={premium.error} />;
  }

  return (
    <div className="max-w-2xl space-y-8">
      <SectionHeading
        eyebrow="General"
        title="Command prefixes"
        description="The character sequences that trigger benny's text commands in this server."
      />
      <PrefixesForm
        guildId={guildId}
        initial={result.data.prefixes}
        limit={premium.data.limits.prefixes}
        max={premium.data.premium_limits.prefixes}
      />
    </div>
  );
}
