"use client";

import { useState } from "react";
import type { CommandInfo, CommandParameter } from "@/lib/api-schema-types";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty";

const UNCATEGORIZED = "Other";

function signature(name: string, params: CommandParameter[]): string {
  const args = params.map((p) => (p.required ? `<${p.name}>` : `[${p.name}]`));
  return [name, ...args].join(" ");
}

function matches(command: CommandInfo, query: string): boolean {
  const haystack = [command.name, command.description ?? "", command.category ?? "", ...command.aliases];
  return haystack.some((text) => text.toLowerCase().includes(query));
}

function groupByCategory(commands: CommandInfo[]): [string, CommandInfo[]][] {
  const groups = new Map<string, CommandInfo[]>();
  for (const command of commands) {
    const category = command.category ?? UNCATEGORIZED;
    groups.set(category, [...(groups.get(category) ?? []), command]);
  }
  return [...groups];
}

export function CommandBrowser({ commands }: { commands: CommandInfo[] }) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const groups = groupByCategory(commands.filter((c) => matches(c, q)));

  return (
    <div className="space-y-10">
      <Input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={`Search ${commands.length} commands`}
        aria-label="Search commands"
      />

      {groups.length === 0 ? (
        <EmptyState title="No matching commands" description="Try a different name or keyword." />
      ) : (
        groups.map(([category, items]) => (
          <section key={category} className="space-y-3">
            <h2 className="text-lg font-semibold tracking-[-0.01em] text-ink-bright">{category}</h2>
            <ul className="divide-y divide-line overflow-hidden rounded-lg border border-line">
              {items.map((command) => (
                <CommandRow key={command.name} command={command} />
              ))}
            </ul>
          </section>
        ))
      )}
    </div>
  );
}

function CommandRow({ command }: { command: CommandInfo }) {
  const usage = signature(command.name, command.parameters);
  const described = command.parameters.filter((p) => p.description);

  return (
    <li className="space-y-2.5 bg-surface/60 px-4 py-3.5">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-sm font-medium text-ink-bright">{command.name}</span>
        {command.required_permissions.map((perm) => (
          <Badge key={perm} tone="idle">
            {perm}
          </Badge>
        ))}
      </div>
      {command.description ? (
        <p className="text-sm leading-relaxed text-ink-muted">{command.description}</p>
      ) : null}

      <dl className="grid gap-x-3 gap-y-1 text-[0.8125rem] sm:grid-cols-[6rem_1fr]">
        {command.prefix ? <UsageLine label="Prefix" value={usage} /> : null}
        {command.slash ? <UsageLine label="Slash" value={`/${usage}`} /> : null}
        {command.context_menu ? (
          <UsageLine label="Context menu" value={`Right-click → Apps → ${command.context_menu}`} />
        ) : null}
        {command.aliases.length > 0 ? (
          <UsageLine label="Aliases" value={command.aliases.join(", ")} />
        ) : null}
      </dl>

      {described.length > 0 ? (
        <ul className="space-y-0.5 text-[0.8125rem] text-ink-faint">
          {described.map((p) => (
            <li key={p.name}>
              <span className="font-mono text-ink-muted">{p.name}</span>
              {p.type ? ` (${p.type})` : null}: {p.description}
            </li>
          ))}
        </ul>
      ) : null}
    </li>
  );
}

function UsageLine({ label, value }: { label: string; value: string }) {
  return (
    <>
      <dt className="text-ink-faint">{label}</dt>
      <dd className="font-mono break-words text-ink">{value}</dd>
    </>
  );
}
