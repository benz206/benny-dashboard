export { auth as middleware } from "@/lib/auth";

// Gate the dashboard. The `authorized` callback in lib/auth.ts redirects
// unauthenticated requests to the sign-in page ("/"). Per-guild MANAGE_GUILD
// checks happen again server-side (lib/guards.ts) as defense in depth.
export const config = {
  matcher: ["/dashboard/:path*"],
};
