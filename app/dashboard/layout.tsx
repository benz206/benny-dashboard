import { requireSession } from "@/lib/guards";
import { api } from "@/lib/api";
import { getAdvancedMode } from "@/lib/preferences";
import { Sidebar } from "@/components/dashboard/sidebar";
import { AdvancedModeProvider } from "@/components/dashboard/advanced-mode";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireSession();
  const name = session.user?.name ?? "Account";
  const avatar = session.user?.image ?? null;

  const botGuildIds = await api
    .guildIds()
    .then(({ guild_ids }) => new Set(guild_ids))
    .catch(() => null);
  const guilds = session.guilds
    .filter((g) => !botGuildIds || botGuildIds.has(g.id))
    .map(({ id, name, icon, owner }) => ({ id, name, icon, owner }));

  const advanced = await getAdvancedMode();

  return (
    <AdvancedModeProvider advanced={advanced}>
      <div className="min-h-full lg:flex">
        <Sidebar guilds={guilds} user={{ name, avatar }} />
        <main className="min-w-0 flex-1">
          <div className="mx-auto w-full max-w-5xl px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
            {children}
          </div>
        </main>
      </div>
    </AdvancedModeProvider>
  );
}
