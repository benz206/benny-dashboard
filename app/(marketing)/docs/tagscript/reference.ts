import type { Embed } from "@/components/discord/discord-preview";

export type Entry = {
  syntax: string;
  aliases?: string;
  description: string;
  example: string;
  result: string;
};

export type Section = {
  id: string;
  title: string;
  intro?: string;
  entries: Entry[];
};

export type Showcase = {
  title: string;
  note: string;
  source: string;
  content?: string;
  embed?: Embed;
};

/*
 * Mirrors benny-rs src/tagscript (blocks.rs, context.rs) and the tag runner in
 * src/cogs/tags.rs. Examples assume the tag was run by NewMember in #general
 * of Aurora Collective (1248 members).
 */
export const SECTIONS: Section[] = [
  {
    id: "variables",
    title: "Variables",
    intro:
      "Attributes use a dot or parentheses: {user.id} and {user(id)} are the same. An unknown attribute renders nothing.",
    entries: [
      {
        syntax: "{user}",
        aliases: "{author}",
        description:
          "The member who ran the tag. Attributes: name (also nick, which returns the username), id, mention, avatar, discriminator.",
        example: "Hi {user}, your id is {user.id}.",
        result: "Hi NewMember, your id is 80351110224678912.",
      },
      {
        syntax: "{target}",
        description:
          "The first member mentioned in the message, or the invoker when nobody is mentioned. Same attributes as {user}.",
        example: "{user} hugs {target.mention}!",
        result: "NewMember hugs @mira!",
      },
      {
        syntax: "{channel}",
        description: "The channel the tag ran in. Attributes: name, id, mention.",
        example: "You're in {channel.mention}.",
        result: "You're in #general.",
      },
      {
        syntax: "{server}",
        aliases: "{guild}",
        description: "The server. Attributes: name, id, member_count (or members), icon.",
        example: "{server} has {server.member_count} members.",
        result: "Aurora Collective has 1248 members.",
      },
      {
        syntax: "{args}",
        description:
          "Everything typed after the tag name. Index it by word: {args(1)} is the first word, {args(-1)} the last, {args(2+)} the second word onward and {args(+2)} the first two. {1}, {2}… are shorthand for {args(1)}, {args(2)}…. A payload changes the separator: {args(1):,} splits on commas. An out-of-range index returns the whole text.",
        example: "!colors red green blue → First: {args(1)}, rest: {args(2+)}",
        result: "First: red, rest: green blue",
      },
      {
        syntax: "{uses}",
        description: "How many times the tag had been used before this run.",
        example: "This tag has run {uses} times.",
        result: "This tag has run 41 times.",
      },
      {
        syntax: "{=(name):value}",
        aliases: "{let(name):value}, {var(name):value}, {assign(name):value}, {$name:value}",
        description:
          "Stores a variable and renders nothing. Read it back with {name}, and index it like {args}. Blocks run left to right, so assign before you read. A variable named after a block (count, math, if…) is shadowed by that block.",
        example: "{=(pet):cat}My pet is a {pet}.",
        result: "My pet is a cat.",
      },
      {
        syntax: "{//:text}",
        aliases: "{comment:text}, {#text}",
        description: "A comment. Renders nothing.",
        example: "Hello{//:greeting for new members}!",
        result: "Hello!",
      },
    ],
  },
  {
    id: "logic",
    title: "Logic",
    intro:
      "Conditions compare two sides with ==, !=, >, <, >= or <=, or are the words true and false. == and != compare text exactly; the others compare numbers. Both branches of a block are evaluated before one is picked, so an action such as {react} or {stop} in either branch runs. Give actions their own condition instead.",
    entries: [
      {
        syntax: "{if(condition):then|else}",
        description:
          "Renders then when the condition holds, else otherwise. Without a |, renders the whole payload or nothing. Escape a literal pipe as \\|.",
        example: "!greet Sam → {if({args}==):Tell me your name!|Hi, {args}!}",
        result: "Hi, Sam!",
      },
      {
        syntax: "{any(c1|c2|…):then|else}",
        aliases: "{or(…)}",
        description: "Like if, but passes when at least one condition holds.",
        example: "!hello hey → {any({args}==hi|{args}==hey):Hey there!|Say hi first.}",
        result: "Hey there!",
      },
      {
        syntax: "{all(c1|c2|…):then|else}",
        aliases: "{and(…)}",
        description: "Like if, but passes only when every condition holds.",
        example: "!pick 7 → {all({args}>0|{args}<11):Picked {args}.|Pick 1 to 10.}",
        result: "Picked 7.",
      },
      {
        syntax: "{not:condition}",
        description: "Renders true or false, the opposite of the condition.",
        example: "{not:5>3}",
        result: "false",
      },
      {
        syntax: "{break(condition):message}",
        aliases: "{short(…)}, {shortcircuit(…)}",
        description:
          "When the condition holds, the whole output is replaced with message. The rest of the tag still runs, including its actions.",
        example: "!roll → {break({args}==):Usage: !roll <sides>}Rolling a d{args}…",
        result: "Usage: !roll <sides>",
      },
      {
        syntax: "{stop(condition):message}",
        aliases: "{halt(…)}",
        description:
          "When the condition holds, stops processing: the output is the text rendered so far followed by message, and no later block runs. The condition is required; use {stop(true):…} to stop unconditionally.",
        example: "!find → Searching… {stop({args}==):nothing to search for.} Found {args}.",
        result: "Searching… nothing to search for.",
      },
    ],
  },
  {
    id: "math-text",
    title: "Math and text",
    entries: [
      {
        syntax: "{math:expression}",
        aliases: "{m:…}, {calc:…}, {+:…}",
        description:
          "Evaluates + - * / % ^ and parentheses. Renders <math error> for invalid input or division by zero.",
        example: "{math:(2+3)*4} and {m:10/4}",
        result: "20 and 2.5",
      },
      {
        syntax: "{ord:number}",
        description:
          "Adds thousands separators and an ordinal suffix. {ord(c):n} only adds separators; {ord(i):n} only adds the suffix.",
        example: "{ord:1248} / {ord(c):1248} / {ord(i):22}",
        result: "1,248th / 1,248 / 22nd",
      },
      {
        syntax: "{replace(from,to):text}",
        aliases: "{sub(…)}",
        description: "Replaces every from with to. The parameter splits at its first comma.",
        example: "{replace(cat,dog):I love my cat}",
        result: "I love my dog",
      },
      {
        syntax: "{upper:text} {lower:text}",
        description: "Changes the case of text.",
        example: "{upper:loud} {lower:QUIET}",
        result: "LOUD quiet",
      },
      {
        syntax: "{len:text}",
        aliases: "{length:…}",
        description: "Counts characters. {len(w):text} counts words; {len(s):text} counts spaces.",
        example: "{len:hello} / {len(w):one two three}",
        result: "5 / 3",
      },
      {
        syntax: "{count(needle):text}",
        description: "Counts how many times needle appears in text.",
        example: "{count(a):banana}",
        result: "3",
      },
      {
        syntax: "{in(needle):text}",
        description: "true if needle appears anywhere in text, false otherwise.",
        example: "{in(pie):apple pie}",
        result: "true",
      },
      {
        syntax: "{contains(word):text}",
        description: "true if word is one of text's space-separated words.",
        example: "{contains(mute):to be muted?}",
        result: "false",
      },
      {
        syntax: "{index(word):text}",
        description: "The 0-based position of word among text's words, or -1.",
        example: "{index(food):I love to eat food}",
        result: "4",
      },
      {
        syntax: "{urlencode:text}",
        description: "Percent-encodes text for a URL. {urlencode(+):text} encodes spaces as +.",
        example: "https://google.com/search?q={urlencode(+):benny bot}",
        result: "https://google.com/search?q=benny+bot",
      },
      {
        syntax: "{urldecode:text}",
        description: "Reverses urlencode. {urldecode(+):text} also turns + into spaces.",
        example: "{urldecode:hello%20world}",
        result: "hello world",
      },
    ],
  },
  {
    id: "random",
    title: "Random",
    intro:
      "Give random, choose or range a seed in parentheses to make the pick repeatable: the same seed always gives the same result.",
    entries: [
      {
        syntax: "{random:a~b~c}",
        aliases: "{rand:…}, {#:…}",
        description:
          "Picks one item. Separate items with ~, or with commas when there is no ~. Prefix an item with weight| to make it likelier.",
        example: "{random:9|Common~1|Rare}",
        result: "Common (9 times in 10)",
      },
      {
        syntax: "{choose:a|b|c}",
        description: "Picks one pipe-separated item.",
        example: "{choose:rock|paper|scissors}",
        result: "paper",
      },
      {
        syntax: "{range:min-max}",
        description:
          "A random whole number from min to max, inclusive. {range:max} starts at 0, and {range(min,max)} also works.",
        example: "You rolled {range:1-6}.",
        result: "You rolled 4.",
      },
      {
        syntax: "{rangef:min-max}",
        description: "Like range, with one decimal place.",
        example: "{rangef:1-5}",
        result: "3.7",
      },
      {
        syntax: "{random(seed):…}",
        description: "A seeded pick. Seeding with the member's id gives each member a fixed answer.",
        example: "Your color is {random({user.id}):red~green~blue}.",
        result: "Your color is green. (every time, for this member)",
      },
    ],
  },
  {
    id: "time",
    title: "Time",
    intro:
      "Times are UTC. A timestamp is either unix seconds or an ISO 8601 date such as 2026-12-07 or 2026-12-07T18:30:00Z. Formats use strftime codes such as %Y, %m, %d, %H, %M, %A and %b.",
    entries: [
      {
        syntax: "{unix}",
        description: "The current time in unix seconds.",
        example: "{unix}",
        result: "1796601600",
      },
      {
        syntax: "{strf(timestamp):format}",
        description: "Formats a timestamp. Leave the timestamp out to format the current time.",
        example: "{strf(0):%Y-%m-%d} / {strf:%A}",
        result: "1970-01-01 / Monday",
      },
      {
        syntax: "{strftime(format):timestamp}",
        description: "The same as strf with the format and timestamp swapped.",
        example: "{strftime(%d %b %Y):2026-12-07}",
        result: "07 Dec 2026",
      },
    ],
  },
  {
    id: "embeds",
    title: "Embeds",
    intro:
      "Each embed block adds to one embed that is sent with the message, and renders nothing itself. In welcome and goodbye messages, a saved custom embed takes the place of one built here.",
    entries: [
      {
        syntax: "{embed(attribute):value}",
        description:
          "Sets title, description, url, color (or colour), thumbnail, image, footer or author. A color is #rrggbb, 0xrrggbb, a decimal number, or one of red, blue, green, yellow, orange, purple, white, black, gold, teal.",
        example: "{embed(title):Rules}{embed(color):#f38ba8}",
        result: "An embed titled Rules with a pink accent",
      },
      {
        syntax: "{embed(field):name|value|inline}",
        description: "Adds a field. inline is optional and true or false.",
        example: "{embed(field):Members|{server.member_count}|true}",
        result: "A field named Members showing 1248",
      },
      {
        syntax: "{embed({json})}",
        aliases: "{embed:{json}}",
        description:
          "Merges a Discord embed JSON object, optionally wrapped as {\"embed\": {…}}. Invalid JSON is ignored.",
        example: '{embed({"title":"Hello","description":"From JSON"})}',
        result: "An embed titled Hello",
      },
    ],
  },
  {
    id: "actions",
    title: "Actions",
    intro: "Actions change what happens around the reply. They run in tags only, not in welcome or goodbye messages.",
    entries: [
      {
        syntax: "{react:emoji~emoji}",
        description:
          "Reacts to the invoking message with up to 5 emoji, separated by ~ or commas. More than 5 renders `Reaction Limit Reached (5)` and adds none. The last react block wins.",
        example: "Vote now! {react:👍~👎}",
        result: "Vote now! (with 👍 and 👎 added to your message)",
      },
      {
        syntax: "{delete}",
        aliases: "{del}",
        description: "Deletes the invoking message. {delete(condition)} deletes only when the condition holds.",
        example: "{delete({args}==secret)}Shh.",
        result: "Shh. (and the invoking message is deleted when the argument is secret)",
      },
      {
        syntax: "{redirect(target)}",
        description:
          "Sends the reply somewhere else: dm to the invoker's DMs, reply as a reply to the invoking message, or a channel by mention, id or name. If the channel doesn't exist, isn't a text channel, or the invoker can't view and send messages there, the reply goes to the invoking channel.",
        example: "{redirect(dm)}Here is your secret.",
        result: "Here is your secret. (in a DM)",
      },
      {
        syntax: "{cooldown(seconds):key}",
        aliases: "{cd(…)}",
        description:
          "Limits how often the tag runs. The key picks the bucket: {user.id} for per-member, {channel.id} for per-channel, or any fixed text for everyone. {cooldown(rate|seconds):key} allows rate uses per window. Anything after a | in the payload is the message sent while on cooldown, where {retry_after} is the seconds left and {key} the bucket. Without one, benny says “This tag is on cooldown. Try again in Ns.”",
        example: "{cd(3|60):{user.id}|Slow down! Try again in {retry_after}s.}",
        result: "Slow down! Try again in 41.27s. (on the 4th use within a minute)",
      },
    ],
  },
  {
    id: "gates",
    title: "Access gates",
    intro:
      "Gates decide who can run a tag. Each item is a role (name, mention or id), a channel (name, mention or id) or a member (mention or id); names ignore case. The whole tag is rendered first, then checked: when a gate denies, benny sends only the gate's response, if it has one, with no reactions, deletion or reply. Only the first require and first blacklist count; later ones render as plain text. Gates fail closed: if a gate has no items, or is never reached because a {stop} ran first or the output hit its size limit, the tag does nothing.",
    entries: [
      {
        syntax: "{require(item, item):response}",
        aliases: "{whitelist(…)}",
        description: "Runs only if the invoker matches at least one item.",
        example: "{require(Moderator, Admin):Only staff can use this.}Pinging the team…",
        result: "Only staff can use this. (for members without either role)",
      },
      {
        syntax: "{blacklist(item, item):response}",
        description: "Refuses to run if the invoker matches any item. The response is optional.",
        example: "{blacklist(Muted, announcements):Not here, sorry.}Meme time!",
        result: "Not here, sorry. (for Muted members, or in #announcements)",
      },
    ],
  },
  {
    id: "debug",
    title: "Debug",
    entries: [
      {
        syntax: "{debug}",
        description:
          "Attaches an embed listing every variable and its value. {debug:a,b} or {debug(include):a,b} lists only those; {debug(exclude):a,b} lists all but those. i, inc, e and exc are short forms.",
        example: "{=(a):1}{=(b):2}{debug(exclude):b}",
        result: "A “Debug” embed showing a: 1",
      },
    ],
  },
];

export const SHOWCASES: Showcase[] = [
  {
    title: "Greeting with a random line",
    note: "!hello",
    source: "Hey {user.mention}! {random:Good to see you~Welcome back~Glad you're here}. {react:👋}",
    content: "Hey <@1>! Welcome back.",
  },
  {
    title: "Embed built from blocks",
    note: "!info",
    source:
      "{embed(title):{server}}{embed(description):Be kind and keep it on-topic.}{embed(color):#f38ba8}{embed(field):Members|{server.member_count}|true}{embed(field):Channel|{channel.mention}|true}{embed(footer):Asked by {user}}",
    embed: {
      title: "Aurora Collective",
      description: "Be kind and keep it on-topic.",
      color: 0xf38ba8,
      fields: [
        { name: "Members", value: "1248", inline: true },
        { name: "Channel", value: "<#1>", inline: true },
      ],
      footer: { text: "Asked by NewMember" },
    },
  },
  {
    title: "Staff-only tag, denied",
    note: "!lockdown, run by a member without the role",
    source: "{require(Moderator):Only moderators can use this.}{cd(30):{user.id}}{delete}Lockdown started by {user}.",
    content: "Only moderators can use this.",
  },
];
