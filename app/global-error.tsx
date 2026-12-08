"use client";

import { fontVariables } from "./fonts";
import "./globals.css";
import ErrorPage from "./error";

export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en" className={`${fontVariables} h-full antialiased`}>
      <body className="min-h-full">
        <title>Something went wrong · benny</title>
        <ErrorPage error={error} retry={retry} />
      </body>
    </html>
  );
}
