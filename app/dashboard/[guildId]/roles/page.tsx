import type { Metadata } from "next";
import { api } from "@/lib/api";
import { loadResource } from "@/lib/load";
import { SectionHeading } from "@/components/ui/panel";
import { ResourceError } from "@/components/dashboard/resource-error";
import { RolesForm } from "./roles-form";

export const metadata: Metadata = { title: "Roles" };

export default async function RolesPage({
  params,
}: {
  params: Promise<{ guildId: string }>;
}) {
  const { guildId } = await params;
  const [result, premium] = await Promise.all([
    loadResource(() => api.getRoles(guildId)),
    loadResource(() => api.guildPremium(guildId)),
  ]);

  if (!result.ok) {
    return <ResourceError eyebrow="General" title="Roles" message={result.error} />;
  }
  if (!premium.ok) {
    return <ResourceError eyebrow="General" title="Roles" message={premium.error} />;
  }

  return (
    <div className="max-w-2xl space-y-8">
      <SectionHeading
        eyebrow="General"
        title="Roles"
        description="Roles assigned automatically on join, plus sticky roles that persist across rejoins."
      />
      <RolesForm
        guildId={guildId}
        initial={result.data}
        limit={premium.data.limits.autoroles}
        max={premium.data.premium_limits.autoroles}
      />
    </div>
  );
}
