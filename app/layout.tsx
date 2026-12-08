import type { Metadata, Viewport } from "next";
import { fontVariables } from "./fonts";
import "./globals.css";

const title = "benny: moderation and community tools for Discord";
const description =
  "A Discord bot for moderation, automod, toxicity filtering, welcomes, levels, giveaways and music, configured from a web dashboard.";

export const metadata: Metadata = {
  title: {
    default: title,
    template: "%s · benny",
  },
  description,
  applicationName: "benny",
  openGraph: {
    type: "website",
    siteName: "benny",
    title,
    description,
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
};

export const viewport: Viewport = {
  themeColor: "#181825",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${fontVariables} h-full antialiased`}>
      <body className="min-h-full">{children}</body>
    </html>
  );
}
