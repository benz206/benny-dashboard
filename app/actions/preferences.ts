"use server";

import { cookies } from "next/headers";
import { ADVANCED_MODE_COOKIE } from "@/lib/preferences";

const ONE_YEAR_SECS = 60 * 60 * 24 * 365;

export async function setAdvancedMode(on: boolean) {
  if (typeof on !== "boolean") throw new Error("Advanced mode must be on or off.");
  const store = await cookies();
  if (!on) {
    store.delete(ADVANCED_MODE_COOKIE);
    return;
  }
  store.set(ADVANCED_MODE_COOKIE, "1", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: ONE_YEAR_SECS,
    path: "/",
  });
}
