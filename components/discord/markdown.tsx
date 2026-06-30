import type { ReactNode } from "react";

/* ============================================================================
   Discord-flavoured markdown → React, for the message preview.
   A pragmatic subset covering what welcome/goodbye/tag messages actually use:
   headings, blockquotes, lists, code, bold/italic/underline/strike/spoiler,
   masked links, mentions, and benny's TagScript placeholders.
   ============================================================================ */

/** Sample values substituted for placeholders so the preview reads like a real post. */
const SAMPLE = {
  memberName: "NewMember",
  serverName: "Aurora Collective",
  memberCount: "1,248",
  channel: "general",
};

let keySeq = 0;
const key = () => `dm${keySeq++}`;

function Mention({ children }: { children: ReactNode }) {
  return (
    <span
      style={{
        background: "var(--dc-mention-bg)",
        color: "var(--dc-mention)",
        borderRadius: 3,
        padding: "0 2px",
        fontWeight: 500,
      }}
    >
      {children}
    </span>
  );
}

function Token({ children }: { children: ReactNode }) {
  // Unknown placeholder — shown as a faint chip so it's clearly a variable.
  return (
    <span
      style={{
        background: "var(--dc-deep)",
        color: "var(--dc-faint)",
        borderRadius: 3,
        padding: "0 4px",
        fontFamily: "var(--font-mono), monospace",
        fontSize: "0.85em",
      }}
    >
      {children}
    </span>
  );
}

/** Render a benny / TagScript placeholder like `{user.mention}` as a sample value. */
function renderPlaceholder(raw: string): ReactNode {
  const k = raw.trim().toLowerCase().replace(/^@/, "");
  if (["user", "user.mention", "member.mention", "mention", "member"].includes(k))
    return <Mention key={key()}>@{SAMPLE.memberName}</Mention>;
  if (["channel", "channel.mention"].includes(k))
    return <Mention key={key()}># {SAMPLE.channel}</Mention>;
  if (["server.membercount", "membercount", "member_count", "server.members", "count"].includes(k))
    return <span key={key()}>{SAMPLE.memberCount}</span>;
  if (["user.name", "username", "user.tag", "member.name", "user.displayname", "user.display"].includes(k))
    return <span key={key()}>{SAMPLE.memberName}</span>;
  if (["server", "server.name", "guild", "guild.name"].includes(k))
    return <span key={key()}>{SAMPLE.serverName}</span>;
  if (["channel.name"].includes(k)) return <span key={key()}>{SAMPLE.channel}</span>;
  return <Token key={key()}>{`{${raw}}`}</Token>;
}

type Rule = {
  re: RegExp;
  render: (m: RegExpMatchArray) => ReactNode;
};

// Inline rules. Earliest match in the string wins; ties broken by array order.
const INLINE: Rule[] = [
  {
    re: /`([^`\n]+)`/,
    render: (m) => (
      <code
        key={key()}
        style={{
          background: "var(--dc-deep)",
          borderRadius: 4,
          padding: "1px 4px",
          fontFamily: "var(--font-mono), monospace",
          fontSize: "0.85em",
        }}
      >
        {m[1]}
      </code>
    ),
  },
  { re: /\*\*([\s\S]+?)\*\*/, render: (m) => <strong key={key()}>{inline(m[1])}</strong> },
  { re: /__([\s\S]+?)__/, render: (m) => <u key={key()}>{inline(m[1])}</u> },
  { re: /~~([\s\S]+?)~~/, render: (m) => <s key={key()}>{inline(m[1])}</s> },
  {
    re: /\|\|([\s\S]+?)\|\|/,
    render: (m) => (
      <span
        key={key()}
        style={{ background: "var(--dc-deep)", borderRadius: 4, padding: "0 2px", color: "var(--dc-deep)" }}
        title="Spoiler"
      >
        {inline(m[1])}
      </span>
    ),
  },
  { re: /\*([^\s*][\s\S]*?)\*/, render: (m) => <em key={key()}>{inline(m[1])}</em> },
  { re: /_([^_\n]+?)_/, render: (m) => <em key={key()}>{inline(m[1])}</em> },
  {
    re: /\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/,
    render: (m) => (
      <a key={key()} href={m[2]} style={{ color: "var(--dc-link)", textDecoration: "none" }}>
        {inline(m[1])}
      </a>
    ),
  },
  {
    re: /(https?:\/\/[^\s<]+)/,
    render: (m) => (
      <a key={key()} href={m[1]} style={{ color: "var(--dc-link)", textDecoration: "none" }}>
        {m[1]}
      </a>
    ),
  },
  { re: /<@!?(\d+)>/, render: () => <Mention key={key()}>@{SAMPLE.memberName}</Mention> },
  { re: /<#(\d+)>/, render: () => <Mention key={key()}># {SAMPLE.channel}</Mention> },
  { re: /<@&(\d+)>/, render: () => <Mention key={key()}>@Member</Mention> },
  { re: /\{([^}\n]+)\}/, render: (m) => renderPlaceholder(m[1]) },
];

/** Resolve inline formatting within a single run of text. */
function inline(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  let rest = text;

  while (rest.length > 0) {
    let best: { rule: Rule; m: RegExpMatchArray; index: number } | null = null;
    for (const rule of INLINE) {
      const m = rest.match(rule.re);
      if (m && m.index !== undefined && (best === null || m.index < best.index)) {
        best = { rule, m, index: m.index };
        if (m.index === 0) break; // can't beat a match at the very start
      }
    }
    if (!best) {
      out.push(rest);
      break;
    }
    if (best.index > 0) out.push(rest.slice(0, best.index));
    out.push(best.rule.render(best.m));
    rest = rest.slice(best.index + best.m[0].length);
  }
  return out;
}

/** Render full message content with block + inline handling. */
export function renderMarkdown(text: string): ReactNode {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Fenced code block ```
    if (line.trimStart().startsWith("```")) {
      const body: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trimStart().startsWith("```")) body.push(lines[i++]);
      i++; // closing fence
      blocks.push(
        <pre
          key={key()}
          style={{
            background: "var(--dc-deep)",
            border: "1px solid var(--dc-divider)",
            borderRadius: 4,
            padding: "8px 10px",
            margin: "4px 0",
            overflowX: "auto",
            fontFamily: "var(--font-mono), monospace",
            fontSize: "0.8125rem",
            whiteSpace: "pre-wrap",
          }}
        >
          {body.join("\n")}
        </pre>,
      );
      continue;
    }

    // Blockquote (one or more consecutive `> ` lines)
    if (/^>\s?/.test(line)) {
      const quote: string[] = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) quote.push(lines[i++].replace(/^>\s?/, ""));
      blocks.push(
        <blockquote
          key={key()}
          style={{ display: "flex", gap: 12, margin: "2px 0" }}
        >
          <span style={{ width: 4, borderRadius: 4, background: "var(--dc-divider)", flex: "none" }} />
          <span style={{ whiteSpace: "pre-wrap" }}>{joinLines(quote)}</span>
        </blockquote>,
      );
      continue;
    }

    // Headings (#, ##, ###)
    const h = line.match(/^(#{1,3})\s+(.*)$/);
    if (h) {
      const size = h[1].length === 1 ? "1.375rem" : h[1].length === 2 ? "1.15rem" : "1rem";
      blocks.push(
        <div
          key={key()}
          style={{ fontWeight: 700, fontSize: size, color: "var(--dc-text-strong)", margin: "6px 0 2px" }}
        >
          {inline(h[2])}
        </div>,
      );
      i++;
      continue;
    }

    // Unordered list items (- or *)
    if (/^\s*[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i]))
        items.push(lines[i++].replace(/^\s*[-*]\s+/, ""));
      blocks.push(
        <ul key={key()} style={{ margin: "2px 0", paddingLeft: 22, listStyle: "disc" }}>
          {items.map((it) => (
            <li key={key()} style={{ margin: "1px 0" }}>
              {inline(it)}
            </li>
          ))}
        </ul>,
      );
      continue;
    }

    // Plain paragraph — gather consecutive non-special lines, preserve newlines.
    const para: string[] = [];
    while (
      i < lines.length &&
      !/^>\s?/.test(lines[i]) &&
      !/^(#{1,3})\s+/.test(lines[i]) &&
      !/^\s*[-*]\s+/.test(lines[i]) &&
      !lines[i].trimStart().startsWith("```")
    ) {
      para.push(lines[i++]);
    }
    blocks.push(
      <div key={key()} style={{ whiteSpace: "pre-wrap" }}>
        {joinLines(para)}
      </div>,
    );
  }

  return blocks;
}

/** Inline-render an array of lines, inserting <br> between them. */
function joinLines(lines: string[]): ReactNode[] {
  const out: ReactNode[] = [];
  lines.forEach((ln, idx) => {
    if (idx > 0) out.push(<br key={key()} />);
    out.push(...inline(ln));
  });
  return out;
}

/** Inline-only render (used for embed titles, field names, footers). */
export function renderInline(text: string): ReactNode {
  return inline(text);
}
