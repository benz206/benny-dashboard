export { auth as middleware } from "@/lib/auth";

// Gate the dashboard. The `authorized` callback in lib/auth.ts redirects
// unauthenticated requests to the sign-in page ("/"). Per-guild MANAGE_GUILD
// checks happen again server-side (lib/guards.ts) as defense in depth.
// Runs on every page, not just /dashboard, because it is the only place the
// refreshed session cookie gets written back (see lib/auth.ts).
export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
