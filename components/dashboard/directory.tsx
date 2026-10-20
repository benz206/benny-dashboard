"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import type { Directory, DirectoryChannel } from "@/lib/api-schema-types";
import { MonoInput, Select } from "@/components/ui/input";

type Kind = DirectoryChannel["kind"];

const MESSAGE_CHANNELS: Kind[] = ["text", "announcement"];

const DirectoryContext = createContext<Directory | null>(null);

export function DirectoryProvider({
  directory,
  children,
}: {
  directory: Directory | null;
  children: ReactNode;
}) {
  return <DirectoryContext.Provider value={directory}>{children}</DirectoryContext.Provider>;
}

export function useDirectory() {
  return useContext(DirectoryContext);
}

function shortId(id: string) {
  return `…${id.slice(-4)}`;
}

function roleColor(color: number) {
  return color ? `#${color.toString(16).padStart(6, "0")}` : "var(--color-ink-faint)";
}

type PickerProps = {
  value: string;
  onChange: (value: string) => void;
  id?: string;
  disabled?: boolean;
  noneLabel?: string;
  "aria-label"?: string;
};

export function ChannelPicker({
  value,
  onChange,
  kinds = MESSAGE_CHANNELS,
  noneLabel = "None",
  ...rest
}: PickerProps & { kinds?: Kind[] }) {
  const directory = useDirectory();

  const groups = useMemo(() => {
    if (!directory) return [];
    const categories = directory.channels.filter((c) => c.kind === "category");
    const usable = directory.channels.filter((c) => kinds.includes(c.kind));
    const loose = usable.filter((c) => !c.parent_id);
    return [
      { id: "", name: null as string | null, channels: loose },
      ...categories.map((cat) => ({
        id: cat.id,
        name: cat.name,
        channels: usable.filter((c) => c.parent_id === cat.id),
      })),
    ].filter((g) => g.channels.length > 0);
  }, [directory, kinds]);

  if (!directory) {
    return (
      <MonoInput
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Channel id"
        inputMode="numeric"
        {...rest}
      />
    );
  }

  const known = directory.channels.some((c) => c.id === value);

  return (
    <Select value={value} onChange={(e) => onChange(e.target.value)} {...rest}>
      <option value="">{noneLabel}</option>
      {value && !known ? <option value={value}>Unknown channel ({shortId(value)})</option> : null}
      {groups.map((group) =>
        group.name ? (
          <optgroup key={group.id} label={group.name}>
            {group.channels.map((c) => (
              <option key={c.id} value={c.id}>
                #{c.name}
              </option>
            ))}
          </optgroup>
        ) : (
          group.channels.map((c) => (
            <option key={c.id} value={c.id}>
              #{c.name}
            </option>
          ))
        ),
      )}
    </Select>
  );
}

export function RolePicker({
  value,
  onChange,
  exclude = [],
  noneLabel = "None",
  ...rest
}: PickerProps & { exclude?: string[] }) {
  const directory = useDirectory();

  if (!directory) {
    return (
      <MonoInput
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Role id"
        inputMode="numeric"
        {...rest}
      />
    );
  }

  const known = directory.roles.some((r) => r.id === value);

  return (
    <Select value={value} onChange={(e) => onChange(e.target.value)} {...rest}>
      <option value="">{noneLabel}</option>
      {value && !known ? <option value={value}>Unknown role ({shortId(value)})</option> : null}
      {directory.roles
        .filter((r) => !exclude.includes(r.id) || r.id === value)
        .map((r) => (
          <option key={r.id} value={r.id} disabled={r.managed}>
            {r.name}
            {r.managed ? " (managed)" : ""}
          </option>
        ))}
    </Select>
  );
}

export function ChannelName({ id }: { id: string }) {
  const channel = useDirectory()?.channels.find((c) => c.id === id);
  return (
    <span className="text-ink-bright">{channel ? `#${channel.name}` : `channel ${shortId(id)}`}</span>
  );
}

export function RoleName({ id }: { id: string }) {
  const role = useDirectory()?.roles.find((r) => r.id === id);
  return (
    <span className="inline-flex min-w-0 items-center gap-1.5">
      <span className="size-2 shrink-0 rounded-full" style={{ background: roleColor(role?.color ?? 0) }} />
      <span className="truncate text-ink-bright">{role ? role.name : `Role ${shortId(id)}`}</span>
    </span>
  );
}
