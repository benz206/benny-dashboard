import type { Metadata } from "next";
import { api } from "@/lib/api";
import { loadResource } from "@/lib/load";
import { SectionHeading } from "@/components/ui/panel";
import { ResourceError } from "@/components/dashboard/resource-error";
import { MessageConfigForm } from "@/components/dashboard/message-config-form";
import { saveGoodbye } from "./actions";

export const metadata: Metadata = { title: "Goodbye" };

export default async function GoodbyePage({
  params,
}: {
  params: Promise<{ guildId: string }>;
}) {
  const { guildId } = await params;
  const result = await loadResource(() => api.getGoodbye(guildId));

  if (!result.ok) {
    return <ResourceError eyebrow="Messages" title="Goodbye" message={result.error} />;
  }

  return (
    <div className="space-y-8">
      <SectionHeading
        eyebrow="Messages"
        title="Goodbye message"
        description="Post a message when a member leaves the server. The preview shows exactly how Discord will render it."
      />
      <MessageConfigForm guildId={guildId} initial={result.data} action={saveGoodbye} kind="goodbye" />
    </div>
  );
}
