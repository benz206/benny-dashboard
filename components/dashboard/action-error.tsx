import Link from "next/link";

export function ActionError({
  guildId,
  error,
  needsPower,
}: {
  guildId: string;
  error: string;
  needsPower?: boolean;
}) {
  if (!needsPower) return error;
  return (
    <>
      {error}{" "}
      <Link href={`/dashboard/${guildId}/premium`} className="font-medium text-signal hover:text-signal-bright">
        Power it with a token
      </Link>
    </>
  );
}
