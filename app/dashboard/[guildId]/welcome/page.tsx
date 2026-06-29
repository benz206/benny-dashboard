import type { Metadata } from "next";
import { api } from "@/lib/api";
import { loadResource } from "@/lib/load";
import { SectionHeading } from "@/components/ui/panel";
import { ResourceError } from "@/components/dashboard/resource-error";
import { MessageConfigForm } from "@/components/dashboard/message-config-form";
import { saveWelcome } from "./actions";

export const metadata: Metadata = { title: "Welcome" };

export default async function WelcomePage({
  params,
}: {
  params: Promise<{ guildId: string }>;
}) {
  const { guildId } = await params;
  const result = await loadResource(() => api.getWelcome(guildId));

  if (!result.ok) {
    return <ResourceError eyebrow="Messages" title="Welcome" message={result.error} />;
  }

  return (
    <div className="max-w-2xl space-y-8">
      <SectionHeading
        eyebrow="Messages"
        title="Welcome message"
        description="Greet members as they join. Post a plain TagScript message, a rich embed, or both."
      />
      <MessageConfigForm guildId={guildId} initial={result.data} action={saveWelcome} kind="welcome" />
    </div>
  );
}
