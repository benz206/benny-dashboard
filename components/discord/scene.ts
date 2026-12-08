import type { Author, Embed, MessageButton, Reaction } from "./discord-preview";

export type ChatMessage = {
  id: string;
  author: Author;
  content?: string;
  embed?: Embed;
  command?: { user: Author; name: string };
  buttons?: MessageButton[];
  ephemeral?: boolean;
};

export type Step =
  | { kind: "typing"; author: Author }
  | { kind: "message"; message: ChatMessage }
  | { kind: "join"; name: string }
  | { kind: "channel"; name: string }
  | { kind: "react"; target: string; emoji: string }
  | { kind: "click"; target: string; label: string }
  | { kind: "remove"; target: string }
  | { kind: "wait"; ms: number };

export type Item =
  | { kind: "message"; message: ChatMessage; reactions: Reaction[]; removed: boolean }
  | { kind: "join"; name: string }
  | { kind: "channel"; name: string };

type MessageItem = Extract<Item, { kind: "message" }>;

export type Frame = {
  items: Item[];
  typing: Author | null;
  pressed: { target: string; label: string } | null;
};

export const EMPTY_FRAME: Frame = { items: [], typing: null, pressed: null };

const DELAY: Record<Exclude<Step["kind"], "wait">, number> = {
  typing: 700,
  message: 1600,
  join: 900,
  channel: 900,
  react: 800,
  click: 1200,
  remove: 1400,
};

export function stepDelay(step: Step): number {
  return step.kind === "wait" ? step.ms : DELAY[step.kind];
}

function addReaction(reactions: Reaction[], emoji: string): Reaction[] {
  if (!reactions.some((r) => r.emoji === emoji)) return [...reactions, { emoji, count: 1 }];
  return reactions.map((r) => (r.emoji === emoji ? { ...r, count: r.count + 1 } : r));
}

function updateMessage(items: Item[], id: string, update: (item: MessageItem) => MessageItem): Item[] {
  return items.map((item) => (item.kind === "message" && item.message.id === id ? update(item) : item));
}

export function apply(frame: Frame, step: Step): Frame {
  const next: Frame = { ...frame, pressed: null };
  switch (step.kind) {
    case "typing":
      return { ...next, typing: step.author };
    case "message":
      return {
        ...next,
        typing: null,
        items: [...frame.items, { kind: "message", message: step.message, reactions: [], removed: false }],
      };
    case "join":
      return { ...next, items: [...frame.items, { kind: "join", name: step.name }] };
    case "channel":
      return { ...next, items: [...frame.items, { kind: "channel", name: step.name }] };
    case "react":
      return {
        ...next,
        items: updateMessage(frame.items, step.target, (item) => ({
          ...item,
          reactions: addReaction(item.reactions, step.emoji),
        })),
      };
    case "click":
      return { ...next, pressed: { target: step.target, label: step.label } };
    case "remove":
      return {
        ...next,
        items: updateMessage(frame.items, step.target, (item) => ({ ...item, removed: true })),
      };
    case "wait":
      return next;
  }
}

export function itemKey(item: Item): string {
  return item.kind === "message" ? item.message.id : `${item.kind}:${item.name}`;
}
