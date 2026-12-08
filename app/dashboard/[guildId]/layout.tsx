import Link from "next/link";
import { requireManageableGuild } from "@/lib/guards";
import { api, BennyApiError, type Directory } from "@/lib/api";
import { NO_LONGER_MANAGE_MESSAGE } from "@/lib/actions";
import { DirectoryProvider } from "@/components/dashboard/directory";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty";

export default async function GuildLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ guildId: string }>;
}) {
  const { guildId } = await params;
  await requireManageableGuild(guildId);
  let directory: Directory | null = null;
  try {
    directory = await api.directory(guildId);
  } catch (error) {
    const forbidden = error instanceof BennyApiError && error.status === 403;
    if (forbidden) {
      return (
        <EmptyState
          title={NO_LONGER_MANAGE_MESSAGE}
          description="If you think you should have access, ask a server admin."
          action={
            <Link href="/dashboard" className={buttonVariants({ variant: "secondary", size: "sm" })}>
              Back to servers
            </Link>
          }
        />
      );
    }
    console.error("Could not load the guild directory; showing raw ids instead.", error);
  }
  return <DirectoryProvider directory={directory}>{children}</DirectoryProvider>;
}
