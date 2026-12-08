"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Pause, Play } from "lucide-react";
import {
  ButtonRow,
  ChannelDivider,
  ChannelHeader,
  CommandHeader,
  EphemeralNote,
  MessageBody,
  MessageRow,
  Reactions,
  Removed,
  SystemJoin,
  TypingIndicator,
} from "./discord-preview";
import { EMPTY_FRAME, apply, itemKey, stepDelay, type Frame, type Item, type Step } from "./scene";

const LOOP_PAUSE_MS = 4000;
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function subscribeVisibility(onChange: () => void) {
  document.addEventListener("visibilitychange", onChange);
  return () => document.removeEventListener("visibilitychange", onChange);
}

function ItemView({ item, frame }: { item: Item; frame: Frame }) {
  if (item.kind === "join") return <SystemJoin name={item.name} />;
  if (item.kind === "channel") return <ChannelDivider channel={item.name} />;

  const { message } = item;
  const pressed = frame.pressed?.target === message.id ? frame.pressed.label : null;
  const row = (
    <MessageRow
      author={message.author}
      header={message.command ? <CommandHeader user={message.command.user} command={message.command.name} /> : null}
    >
      <MessageBody content={message.content} embed={message.embed} />
      {message.buttons ? (
        <ButtonRow buttons={message.buttons.map((b) => ({ ...b, pressed: b.label === pressed }))} />
      ) : null}
      {item.reactions.length > 0 ? <Reactions reactions={item.reactions} /> : null}
      {message.ephemeral ? <EphemeralNote /> : null}
    </MessageRow>
  );
  return item.removed ? <Removed>{row}</Removed> : row;
}

function TranscriptLine({ step }: { step: Step }) {
  switch (step.kind) {
    case "message":
      return (
        <li>
          {step.message.author.name}
          {step.message.command ? ` (${step.message.command.user.name} used ${step.message.command.name})` : ""}:{" "}
          <MessageBody content={step.message.content} embed={step.message.embed} />
        </li>
      );
    case "join":
      return <li>{step.name} joined the server.</li>;
    case "channel":
      return <li>Meanwhile in #{step.name}:</li>;
    case "react":
      return <li>benny reacted with {step.emoji}.</li>;
    case "click":
      return <li>A member clicked {step.label}.</li>;
    case "remove":
      return <li>benny deleted that message.</li>;
    case "typing":
    case "wait":
      return null;
  }
}

export function DemoScene({
  label,
  channel,
  steps,
  height = 360,
}: {
  label: string;
  channel: string;
  steps: Step[];
  height?: number;
}) {
  const reduced = useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => true,
  );
  const pageVisible = useSyncExternalStore(
    subscribeVisibility,
    () => document.visibilityState === "visible",
    () => true,
  );
  const [index, setIndex] = useState(steps.length);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const playing = !reduced && !paused && inView && pageVisible;

  useEffect(() => {
    if (!playing) return;
    const atEnd = index >= steps.length;
    const timer = setTimeout(
      () => setIndex(atEnd ? 0 : index + 1),
      atEnd ? LOOP_PAUSE_MS : stepDelay(steps[index]),
    );
    return () => clearTimeout(timer);
  }, [playing, index, steps]);

  const shown = reduced ? steps.length : index;
  const frame = useMemo(() => steps.slice(0, shown).reduce(apply, EMPTY_FRAME), [steps, shown]);
  const items = shown < steps.length ? frame.items : frame.items.filter((i) => i.kind !== "message" || !i.removed);

  return (
    <div ref={ref} role="group" aria-label={label} className={paused ? "discord dc-paused" : "discord"}>
      <ChannelHeader name={channel}>
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-label={paused ? "Play animation" : "Pause animation"}
          style={{ visibility: reduced ? "hidden" : "visible" }}
          className="grid size-6 place-items-center rounded text-[var(--dc-muted)] hover:bg-[var(--dc-input)] hover:text-[var(--dc-text-strong)]"
        >
          {paused ? <Play className="size-3.5" aria-hidden /> : <Pause className="size-3.5" aria-hidden />}
        </button>
      </ChannelHeader>
      <div
        aria-hidden
        style={{ height, display: "flex", flexDirection: "column", justifyContent: "flex-end", overflow: "hidden" }}
      >
        {items.map((item) => (
          <div key={itemKey(item)} className="rise">
            <ItemView item={item} frame={frame} />
          </div>
        ))}
        <TypingIndicator name={frame.typing?.name ?? null} />
      </div>
      <ol className="sr-only">
        {steps.map((step, i) => (
          <TranscriptLine key={i} step={step} />
        ))}
      </ol>
    </div>
  );
}
