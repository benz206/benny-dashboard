import type { Metadata } from "next";
import { api } from "@/lib/api";
import { loadResource } from "@/lib/load";
import { SectionHeading } from "@/components/ui/panel";
import { ResourceError } from "@/components/dashboard/resource-error";
import { LoggingForm } from "./logging-form";

export const metadata: Metadata = { title: "Logging" };

export default async function LoggingPage({
  params,
}: {
  params: Promise<{ guildId: string }>;
}) {
  const { guildId } = await params;
  const [result, premium] = await Promise.all([
    loadResource(() => api.getLogging(guildId)),
    loadResource(() => api.guildPremium(guildId)),
  ]);

  if (!result.ok) {
    return <ResourceError eyebrow="Messages" title="Logging" message={result.error} />;
  }
  if (!premium.ok) {
    return <ResourceError eyebrow="Messages" title="Logging" message={premium.error} />;
  }

  return (
    <div className="max-w-2xl space-y-8">
      <SectionHeading
        eyebrow="Messages"
        title="Event logging"
        description="Forward moderation and server events to a Discord webhook for record-keeping."
      />
      <LoggingForm guildId={guildId} initial={result.data} powered={premium.data.active} />
    </div>
  );
}
