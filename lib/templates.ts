import type { Embed } from "@/components/discord/discord-preview";
import { SAMPLE } from "@/components/discord/markdown";

export type MessagePayload = { content?: string; embed?: Embed };

export const WELCOME_DEFAULT: MessagePayload = {
  content:
    "Welcome {user.mention} to **{server}**!\nYou're member **#{server.member_count}**. Read the rules below, then say hi.",
  embed: {
    color: 0xf38ba8,
    title: "Server rules",
    description:
      "• Be decent to each other\n• Keep it on-topic",
    footer: { text: "benny" },
  },
};

export const GOODBYE_DEFAULT: MessagePayload = {
  content: "**{user}** left the server. We're now **{server.member_count}** members.",
};

export const HELLO_TAG = {
  name: "hello",
  source: "Hey {user.mention}! {random:Good to see you~Welcome back~Glad you're here}. {react:👋}",
  output: "Hey {user.mention}! Good to see you.",
};

export const GIVEAWAY_POST: MessagePayload = {
  embed: {
    color: 0x5865f2,
    title: "🎉 Giveaway: Nitro Classic",
    description: "Ends in 2 days\nWinners: **1**\nHosted by @mira",
  },
};

export const GIVEAWAY_STARTED: MessagePayload = {
  content: "🎉 Giveaway #4 started for **Nitro Classic**.",
};

export const GIVEAWAY_ENTERED: MessagePayload = { content: "Entry confirmed! 🎉" };

export const AUTOMOD_LOG: MessagePayload = {
  embed: {
    color: 0xffa500,
    title: "Automod triggered",
    description:
      "**Member:** {user.mention}\n**Channel:** {channel.mention}\n**Violation:** invite link\n**Action:** message deleted",
  },
};

export const LEVEL_UP: MessagePayload = { content: "🎉 {user.mention} reached **level 5**!" };

export const WARN_REPLY: MessagePayload = {
  embed: {
    color: 0xfee75c,
    title: `Warned ${SAMPLE.memberName}`,
    description: "Advertising",
    footer: { text: "Warned by mira • Case #12" },
    timestamp: "Today at 11:42 AM",
  },
};
