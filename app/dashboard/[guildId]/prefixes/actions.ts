"use server";

import { api } from "@/lib/api";
import { runGuildMutation } from "@/lib/actions";
import type { PrefixesBody } from "@/lib/api-schema-types";

export async function savePrefixes(guildId: string, prefixes: string[]) {
  return runGuildMutation<PrefixesBody>(guildId, () =>
    api.putPrefixes(guildId, { prefixes }),
  );
}
