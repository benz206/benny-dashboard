import type { Metadata } from "next";
import { fetchCommandCatalog, type CommandInfo } from "@/lib/api";
import { Callout } from "@/components/ui/callout";
import { CommandBrowser } from "./command-browser";

export const metadata: Metadata = {
  title: "Commands",
  description: "Every benny command, with its usage, aliases and the permissions it needs.",
};

async function loadCatalog(): Promise<CommandInfo[] | null> {
  try {
    return await fetchCommandCatalog();
  } catch (error) {
    console.error("Failed to load the command catalog", error);
    return null;
  }
}

export default async function CommandsPage() {
  const commands = await loadCatalog();

  return (
    <article className="mx-auto max-w-4xl px-6 pb-24 pt-16 sm:pt-20">
      <p className="text-sm font-medium text-signal">Reference</p>
      <h1 className="mt-2 text-display font-semibold text-ink-bright">Commands</h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-muted">
        Prefix commands start with your server&rsquo;s prefix. Arguments in{" "}
        <code className="font-mono text-ink">&lt;angle brackets&gt;</code> are required and ones in{" "}
        <code className="font-mono text-ink">[square brackets]</code> are optional.
      </p>
      <div className="mt-10">
        {commands ? (
          <CommandBrowser commands={commands} />
        ) : (
          <Callout tone="danger" title="Couldn’t reach benny">
            The command list is unavailable right now. Try again in a few minutes.
          </Callout>
        )}
      </div>
    </article>
  );
}
