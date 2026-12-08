import type { Metadata } from "next";
import type { ReactNode } from "react";
import { DiscordPreview } from "@/components/discord/discord-preview";
import { SECTIONS, SHOWCASES, type Entry } from "./reference";

export const metadata: Metadata = {
  title: "TagScript reference",
  description: "Every TagScript block and variable benny supports, with examples.",
};

const code = "rounded bg-surface-2/60 px-1 py-0.5 font-mono text-[0.8125rem] text-ink-bright";

function C({ children }: { children: ReactNode }) {
  return <code className={code}>{children}</code>;
}

export default function TagScriptPage() {
  return (
    <article className="mx-auto max-w-4xl px-6 pb-24 pt-16 sm:pt-20">
      <p className="text-sm font-medium text-signal">Reference</p>
      <h1 className="mt-2 text-display font-semibold text-ink-bright">TagScript</h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-muted">
        TagScript is the template language behind benny&rsquo;s tags and welcome and goodbye messages.
        Plain text is sent as written; anything in braces is a block that benny replaces before
        sending.
      </p>

      <nav aria-label="Sections" className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-sm">
        {[{ id: "basics", title: "Basics" }, ...SECTIONS, { id: "unsupported", title: "Not supported" }].map(
          (s) => (
            <a key={s.id} href={`#${s.id}`} className="text-ink-muted transition-colors hover:text-signal">
              {s.title}
            </a>
          ),
        )}
      </nav>

      <div className="mt-12 space-y-14">
        <Section id="basics" title="Basics">
          <div className="space-y-3 text-sm leading-relaxed text-ink-muted">
            <p>
              A block is <C>{"{name}"}</C>, <C>{"{name:payload}"}</C> or <C>{"{name(parameter):payload}"}</C>.
              Blocks can nest, and inner blocks are replaced first, from left to right. A block benny
              doesn&rsquo;t recognize is left exactly as typed.
            </p>
            <p>
              Write <C>{"{{"}</C> or <C>{"}}"}</C> for a literal brace, and <C>{"\\|"}</C> for a
              literal pipe inside a block that splits on pipes.
            </p>
            <p>
              Tags run when a member types your server&rsquo;s prefix followed by the tag name; the rest
              of the message becomes <C>{"{args}"}</C>. Try a script without saving it with the{" "}
              <C>tagtest</C> command. Welcome and goodbye messages support variables, logic, text and
              embeds, plus <C>{"{member}"}</C> (and <C>{"{member.name}"}</C>, <C>.id</C>, <C>.mention</C>,{" "}
              <C>.avatar</C>) for the member who joined or left; <C>{"{target}"}</C>,{" "}
              <C>{"{channel}"}</C> and <C>{"{args}"}</C> are empty there.
            </p>
            <p>
              A tag&rsquo;s reply is cut to 2,000 characters and never pings @everyone, roles or members.
              Blocks nested more than 50 deep are left as typed, and a run stops after 5,000 blocks.
            </p>
          </div>
          <div className="grid gap-3 lg:grid-cols-3">
            {SHOWCASES.map((s) => (
              <figure key={s.title} className="panel flex flex-col overflow-hidden">
                <figcaption className="flex h-10 items-center justify-between gap-3 border-b border-line px-4">
                  <span className="truncate text-xs font-medium text-ink-muted">{s.title}</span>
                  <span className="truncate font-mono text-xs text-ink-faint">{s.note}</span>
                </figcaption>
                <pre className="border-b border-line px-4 py-3 font-mono text-xs leading-relaxed break-words whitespace-pre-wrap text-ink">
                  {s.source}
                </pre>
                <DiscordPreview content={s.content} embed={s.embed} className="mt-auto" />
              </figure>
            ))}
          </div>
        </Section>

        {SECTIONS.map((section) => (
          <Section key={section.id} id={section.id} title={section.title}>
            {section.intro ? (
              <p className="text-sm leading-relaxed text-ink-muted">{section.intro}</p>
            ) : null}
            <ul className="divide-y divide-line overflow-hidden rounded-lg border border-line">
              {section.entries.map((entry) => (
                <EntryRow key={entry.syntax} entry={entry} />
              ))}
            </ul>
          </Section>
        ))}

        <Section id="unsupported" title="Not supported">
          <p className="text-sm leading-relaxed text-ink-muted">
            <C>{"{command}"}</C>, <C>{"{c}"}</C>, <C>{"{com}"}</C>, <C>{"{override}"}</C> and{" "}
            <C>{"{bypass}"}</C> are disabled so a tag can never run commands or skip checks; they render
            nothing. Other blocks from bTagScript, such as <C>{"{python}"}</C>, aren&rsquo;t
            implemented and are left as typed.
          </p>
        </Section>
      </div>
    </article>
  );
}

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-20 space-y-4">
      <h2 className="text-lg font-semibold tracking-[-0.01em] text-ink-bright">{title}</h2>
      {children}
    </section>
  );
}

function EntryRow({ entry }: { entry: Entry }) {
  return (
    <li className="space-y-2.5 bg-surface/60 px-4 py-3.5">
      <div className="space-y-1">
        <p className="font-mono text-sm font-medium break-words text-ink-bright">{entry.syntax}</p>
        {entry.aliases ? (
          <p className="font-mono text-xs break-words text-ink-faint">Also {entry.aliases}</p>
        ) : null}
      </div>
      <p className="text-sm leading-relaxed text-ink-muted">{entry.description}</p>
      <dl className="grid gap-x-3 gap-y-1 text-[0.8125rem] sm:grid-cols-[5rem_1fr]">
        <dt className="text-ink-faint">Example</dt>
        <dd className="font-mono break-words text-ink">{entry.example}</dd>
        <dt className="text-ink-faint">Result</dt>
        <dd className="break-words text-ink">{entry.result}</dd>
      </dl>
    </li>
  );
}
