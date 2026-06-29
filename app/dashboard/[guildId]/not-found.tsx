import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty";

export default function GuildNotFound() {
  return (
    <EmptyState
      title="benny isn't in this server"
      description="The bot may have left, or you opened a server it was never added to. Add benny from your server list to manage it."
      action={
        <Link href="/dashboard" className={buttonVariants({ variant: "secondary", size: "sm" })}>
          Back to servers
        </Link>
      }
    />
  );
}
