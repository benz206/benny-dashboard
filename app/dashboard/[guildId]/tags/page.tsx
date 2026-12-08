import type { Metadata } from "next";
import Link from "next/link";
import { api } from "@/lib/api";
import { loadResource } from "@/lib/load";
import { SectionHeading } from "@/components/ui/panel";
import { buttonVariants } from "@/components/ui/button";
import { ResourceError } from "@/components/dashboard/resource-error";
import { TagsManager } from "./tags-manager";

export const metadata: Metadata = { title: "Tags" };

export default async function TagsPage({
  params,
}: {
  params: Promise<{ guildId: string }>;
}) {
  const { guildId } = await params;
  const result = await loadResource(() => api.listTags(guildId));

  if (!result.ok) {
    return <ResourceError eyebrow="General" title="Tags" message={result.error} />;
  }

  return (
    <div className="space-y-8">
      <SectionHeading
        eyebrow="General"
        title="Tags"
        description="Custom TagScript responders. Create, edit and delete the tags members can call in this server."
        actions={
          <Link href="/docs/tagscript" className={buttonVariants({ variant: "secondary", size: "sm" })}>
            TagScript reference
          </Link>
        }
      />
      <TagsManager guildId={guildId} initial={result.data.tags} />
    </div>
  );
}
