import type { Author } from "./discord-preview";
import { SAMPLE } from "./markdown";
import type { Step } from "./scene";
import {
  AUTOMOD_LOG,
  GIVEAWAY_ENTERED,
  GIVEAWAY_POST,
  GIVEAWAY_STARTED,
  HELLO_TAG,
  LEVEL_UP,
  WARN_REPLY,
  WELCOME_DEFAULT,
} from "@/lib/templates";

export type Demo = { feature: string; label: string; channel: string; steps: Step[]; caption?: string };

const BENNY: Author = { kind: "bot", name: "benny" };
const MEMBER: Author = { kind: "user", name: SAMPLE.memberName, color: "#89b4fa" };
const MOD: Author = { kind: "user", name: "mira", color: "#f38ba8" };
const REGULAR: Author = { kind: "user", name: "kai", color: "#a6e3a1" };

export const DEMOS: Demo[] = [
  {
    feature: "Automod",
    label: "Automod deletes an invite link and logs it",
    channel: "general",
    steps: [
      { kind: "typing", author: MEMBER },
      {
        kind: "message",
        message: { id: "invite", author: MEMBER, content: "come hang out in my server https://discord.gg/xY7k2p" },
      },
      { kind: "wait", ms: 600 },
      { kind: "remove", target: "invite" },
      { kind: "channel", name: "mod-log" },
      { kind: "message", message: { id: "log", author: BENNY, ...AUTOMOD_LOG } },
    ],
  },
  {
    feature: "Moderation",
    label: "A moderator warns a member and benny records the case",
    channel: "general",
    steps: [
      { kind: "typing", author: MEMBER },
      { kind: "message", message: { id: "spam", author: MEMBER, content: "selling followers, dm me 💸" } },
      { kind: "wait", ms: 800 },
      {
        kind: "message",
        message: { id: "warn", author: BENNY, ...WARN_REPLY, command: { user: MOD, name: "/warn" } },
      },
    ],
  },
  {
    feature: "Welcome and goodbye",
    label: "A member joins and benny posts the welcome message",
    channel: "welcome",
    steps: [
      { kind: "join", name: SAMPLE.memberName },
      { kind: "message", message: { id: "welcome", author: BENNY, ...WELCOME_DEFAULT } },
    ],
  },
  {
    feature: "Tags",
    label: `A member runs the ${HELLO_TAG.name} tag`,
    channel: "general",
    caption: HELLO_TAG.source,
    steps: [
      { kind: "typing", author: MEMBER },
      { kind: "message", message: { id: "invoke", author: MEMBER, content: `>${HELLO_TAG.name}` } },
      { kind: "message", message: { id: "reply", author: BENNY, content: HELLO_TAG.output } },
      { kind: "react", target: "invoke", emoji: "👋" },
    ],
  },
  {
    feature: "Levels",
    label: "A member levels up while chatting",
    channel: "general",
    steps: [
      { kind: "typing", author: REGULAR },
      { kind: "message", message: { id: "chat", author: REGULAR, content: "anyone up for a match tonight?" } },
      { kind: "typing", author: MEMBER },
      { kind: "message", message: { id: "answer", author: MEMBER, content: "count me in" } },
      { kind: "message", message: { id: "level", author: BENNY, ...LEVEL_UP } },
    ],
  },
  {
    feature: "Giveaways",
    label: "A moderator starts a giveaway and a member enters",
    channel: "giveaways",
    steps: [
      {
        kind: "message",
        message: {
          id: "giveaway",
          author: BENNY,
          ...GIVEAWAY_POST,
          buttons: [{ label: "Enter 🎉", style: "primary" }],
        },
      },
      {
        kind: "message",
        message: {
          id: "started",
          author: BENNY,
          ...GIVEAWAY_STARTED,
          command: { user: MOD, name: "/giveaway start" },
        },
      },
      { kind: "click", target: "giveaway", label: "Enter 🎉" },
      { kind: "message", message: { id: "entered", author: BENNY, ...GIVEAWAY_ENTERED, ephemeral: true } },
    ],
  },
];
