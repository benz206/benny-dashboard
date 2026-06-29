import "server-only";

import { notFound } from "next/navigation";
import { BennyApiError } from "@/lib/api";

/**
 * Fetch a guild resource for a server component. A 404 (bot not in the guild,
 * or missing resource) renders the not-found page; any other failure is
 * returned so the page can show an inline error instead of crashing.
 */
export async function loadResource<T>(
  fn: () => Promise<T>,
): Promise<{ ok: true; data: T } | { ok: false; error: string }> {
  try {
    return { ok: true, data: await fn() };
  } catch (error) {
    if (error instanceof BennyApiError && error.status === 404) notFound();
    return {
      ok: false,
      error: error instanceof BennyApiError ? error.message : "Could not load this section.",
    };
  }
}
