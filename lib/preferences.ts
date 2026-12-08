import "server-only";

import { cache } from "react";
import { cookies } from "next/headers";

export const ADVANCED_MODE_COOKIE = "benny_advanced";

export const getAdvancedMode = cache(async (): Promise<boolean> => {
  const store = await cookies();
  return store.get(ADVANCED_MODE_COOKIE)?.value === "1";
});
