import { requireManageableGuild } from "@/lib/guards";
import { api } from "@/lib/api";
import { DirectoryProvider } from "@/components/dashboard/directory";

export default async function GuildLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ guildId: string }>;
}) {
  const { guildId } = await params;
  await requireManageableGuild(guildId);
  const directory = await api.directory(guildId).catch(() => null);
  return <DirectoryProvider directory={directory}>{children}</DirectoryProvider>;
}
