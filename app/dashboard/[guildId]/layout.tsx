import { requireManageableGuild } from "@/lib/guards";

export default async function GuildLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ guildId: string }>;
}) {
  const { guildId } = await params;
  await requireManageableGuild(guildId);
  return children;
}
