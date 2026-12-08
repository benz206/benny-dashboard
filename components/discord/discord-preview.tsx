import type { ReactNode } from "react";
import { Mark } from "@/components/brand/logo";
import { formatDate } from "@/lib/format";
import { renderMarkdown, renderInline } from "./markdown";

/*
 * Renders a message the way Discord will display it, using Discord's own
 * dark-theme colours, so the editor shows the real result before saving.
 */

type EmbedField = { name?: string; value?: string; inline?: boolean };
export type Embed = {
  title?: string;
  description?: string;
  url?: string;
  color?: number | string;
  timestamp?: string;
  author?: { name?: string; url?: string; icon_url?: string };
  footer?: { text?: string; icon_url?: string };
  image?: { url?: string };
  thumbnail?: { url?: string };
  fields?: EmbedField[];
};

/** Parse stored embed JSON into exactly what the bot posts: only the keys and
 *  types benny-rs `render_embed` reads. Returns null on anything unusable. */
export function parseEmbed(raw: string | null | undefined): Embed | null {
  if (!raw || !raw.trim()) return null;
  let v: unknown;
  try {
    v = JSON.parse(raw);
  } catch {
    /* invalid JSON: the caller surfaces the error, the preview hides the embed */
    return null;
  }
  if (!isRecord(v)) return null;
  const author = isRecord(v.author) ? v.author : {};
  const authorName = str(author.name);
  const footer = isRecord(v.footer) ? v.footer : {};
  const footerText = str(footer.text);
  return {
    title: str(v.title),
    description: str(v.description),
    url: str(v.url),
    color: isColor(v.color) ? v.color : undefined,
    author: authorName ? { name: authorName, icon_url: str(author.icon_url) } : undefined,
    timestamp: displayTimestamp(v.timestamp),
    footer: footerText ? { text: footerText, icon_url: str(footer.icon_url) } : undefined,
    image: isRecord(v.image) ? { url: str(v.image.url) } : undefined,
    thumbnail: isRecord(v.thumbnail) ? { url: str(v.thumbnail.url) } : undefined,
    fields: Array.isArray(v.fields)
      ? v.fields.filter(isRecord).map((f) => ({
          name: str(f.name),
          value: str(f.value),
          inline: f.inline === true,
        }))
      : undefined,
  };
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function isColor(v: unknown): v is number {
  return typeof v === "number" && Number.isInteger(v) && v >= 0;
}

function str(v: unknown): string | undefined {
  return typeof v === "string" ? v : undefined;
}

/** A stored ISO timestamp in the viewer's locale; TagScript shows as written. */
function displayTimestamp(v: unknown): string | undefined {
  const s = str(v);
  if (s === undefined) return undefined;
  const ms = Date.parse(s);
  return Number.isNaN(ms) ? s : formatDate(ms / 1000);
}

function embedColor(c: Embed["color"]): string {
  if (typeof c === "number" && Number.isFinite(c))
    return `#${(c & 0xffffff).toString(16).padStart(6, "0")}`;
  if (typeof c === "string") {
    const s = c.trim();
    if (/^#?[0-9a-fA-F]{6}$/.test(s)) return s.startsWith("#") ? s : `#${s}`;
  }
  return "#4e5058"; // Discord's default embed accent
}

function BotAvatar() {
  return (
    <span
      aria-hidden
      style={{
        display: "grid",
        placeItems: "center",
        width: 40,
        height: 40,
        borderRadius: "50%",
        background: "linear-gradient(160deg, #2a1416, #1e1f22)",
        flex: "none",
      }}
    >
      <Mark className="size-6" />
    </span>
  );
}

function AppBadge() {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 3,
        background: "var(--dc-blurple)",
        color: "#fff",
        borderRadius: 4,
        padding: "0 4px",
        height: 15,
        fontSize: "0.625rem",
        fontWeight: 600,
        lineHeight: 1,
        letterSpacing: "0.02em",
      }}
    >
      <svg width="10" height="10" viewBox="0 0 16 16" fill="none" aria-hidden>
        <path
          d="M7 11.5 4 8.6l1-1 2 1.9 4.2-4.4 1 1L7 11.5Z"
          fill="#fff"
        />
      </svg>
      APP
    </span>
  );
}

export function EmbedView({ embed }: { embed: Embed }) {
  const accent = embedColor(embed.color);
  const fields = (embed.fields ?? []).filter((f) => f && (f.name || f.value));

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: embed.thumbnail?.url ? "1fr auto" : "1fr",
        gap: 12,
        maxWidth: 432,
        marginTop: 8,
        background: "var(--dc-embed)",
        borderLeft: `4px solid ${accent}`,
        borderRadius: 4,
        padding: "12px 16px 16px 12px",
      }}
    >
      <div style={{ minWidth: 0 }}>
        {embed.author?.name ? (
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
            {embed.author.icon_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={embed.author.icon_url} alt="" width={24} height={24} style={{ borderRadius: "50%" }} />
            ) : null}
            <span style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--dc-text-strong)" }}>
              {embed.author.name}
            </span>
          </div>
        ) : null}

        {embed.title ? (
          <div
            style={{
              fontSize: "1rem",
              fontWeight: 600,
              color: embed.url ? "var(--dc-link)" : "var(--dc-text-strong)",
              marginBottom: 8,
            }}
          >
            {renderInline(embed.title)}
          </div>
        ) : null}

        {embed.description ? (
          <div style={{ fontSize: "0.875rem", color: "var(--dc-text)" }}>
            {renderMarkdown(embed.description)}
          </div>
        ) : null}

        {fields.length > 0 ? (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(6, 1fr)",
              gap: "8px 16px",
              marginTop: 8,
            }}
          >
            {fields.map((f, idx) => (
              <div key={idx} style={{ gridColumn: f.inline ? "span 2" : "span 6", minWidth: 0 }}>
                {f.name ? (
                  <div
                    style={{
                      fontSize: "0.8125rem",
                      fontWeight: 600,
                      color: "var(--dc-text-strong)",
                      marginBottom: 2,
                    }}
                  >
                    {renderInline(f.name)}
                  </div>
                ) : null}
                {f.value ? (
                  <div style={{ fontSize: "0.8125rem", color: "var(--dc-text)" }}>
                    {renderInline(f.value)}
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        ) : null}

        {embed.image?.url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={embed.image.url}
            alt=""
            style={{ marginTop: 12, maxWidth: "100%", borderRadius: 4, display: "block" }}
          />
        ) : null}

        {embed.footer?.text || embed.timestamp ? (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              marginTop: 12,
              fontSize: "0.75rem",
              color: "var(--dc-muted)",
            }}
          >
            {embed.footer?.icon_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={embed.footer.icon_url} alt="" width={20} height={20} style={{ borderRadius: "50%" }} />
            ) : null}
            {embed.footer?.text ? <span>{embed.footer.text}</span> : null}
            {embed.footer?.text && embed.timestamp ? <span>•</span> : null}
            {embed.timestamp ? <span>{embed.timestamp}</span> : null}
          </div>
        ) : null}
      </div>

      {embed.thumbnail?.url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={embed.thumbnail.url}
          alt=""
          style={{ width: 80, height: 80, objectFit: "cover", borderRadius: 4, flex: "none" }}
        />
      ) : null}
    </div>
  );
}

export type Author = { kind: "bot"; name: string } | { kind: "user"; name: string; color: string };

function UserAvatar({ name, color, size = 40 }: { name: string; color: string; size?: number }) {
  return (
    <span
      aria-hidden
      style={{
        display: "grid",
        placeItems: "center",
        width: size,
        height: size,
        borderRadius: "50%",
        background: color,
        color: "#fff",
        fontWeight: 600,
        fontSize: size * 0.4,
        flex: "none",
      }}
    >
      {name.charAt(0).toUpperCase()}
    </span>
  );
}

function authorColor(author: Author): string {
  return author.kind === "user" ? author.color : "var(--dc-text-strong)";
}

export function MessageRow({
  author,
  timestamp = "Today at 11:42 AM",
  header,
  children,
}: {
  author: Author;
  timestamp?: string;
  header?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div style={{ padding: "8px 16px" }}>
      {header}
      <div style={{ display: "flex", gap: 16 }}>
        {author.kind === "bot" ? <BotAvatar /> : <UserAvatar name={author.name} color={author.color} />}
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 2 }}>
            <span style={{ fontSize: "1rem", fontWeight: 500, color: authorColor(author) }}>
              {author.name}
            </span>
            {author.kind === "bot" ? <AppBadge /> : null}
            <span style={{ fontSize: "0.75rem", color: "var(--dc-faint)" }}>{timestamp}</span>
          </div>
          <div style={{ fontSize: "0.9375rem", color: "var(--dc-text)" }}>{children}</div>
        </div>
      </div>
    </div>
  );
}

export function CommandHeader({ user, command }: { user: Author; command: string }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 4,
        marginLeft: 20,
        marginBottom: 4,
        fontSize: "0.8125rem",
        color: "var(--dc-muted)",
      }}
    >
      <span
        aria-hidden
        style={{
          width: 30,
          height: 10,
          marginTop: 8,
          borderLeft: "2px solid var(--dc-divider)",
          borderTop: "2px solid var(--dc-divider)",
          borderTopLeftRadius: 6,
          flex: "none",
        }}
      />
      {user.kind === "user" ? <UserAvatar name={user.name} color={user.color} size={16} /> : null}
      <span style={{ color: authorColor(user), fontWeight: 500 }}>{user.name}</span>
      <span>used</span>
      <span style={{ color: "var(--dc-link)" }}>{command}</span>
    </div>
  );
}

export type ButtonStyle = "primary" | "secondary" | "success" | "danger";

const BUTTON_COLORS: Record<ButtonStyle, string> = {
  primary: "var(--dc-blurple)",
  secondary: "#4e5058",
  success: "#248046",
  danger: "#da373c",
};

export type MessageButton = { label: string; style: ButtonStyle; pressed?: boolean };

export function ButtonRow({ buttons }: { buttons: MessageButton[] }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 8 }}>
      {buttons.map((b) => (
        <span
          key={b.label}
          style={{
            display: "inline-flex",
            alignItems: "center",
            height: 32,
            padding: "0 16px",
            borderRadius: 8,
            background: BUTTON_COLORS[b.style],
            color: "#fff",
            fontSize: "0.875rem",
            fontWeight: 500,
            filter: b.pressed ? "brightness(0.8)" : undefined,
            transform: b.pressed ? "scale(0.96)" : undefined,
            transition: "filter 120ms, transform 120ms",
          }}
        >
          {b.label}
        </span>
      ))}
    </div>
  );
}

export type Reaction = { emoji: string; count: number };

export function Reactions({ reactions }: { reactions: Reaction[] }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginTop: 6 }}>
      {reactions.map((r) => (
        <span
          key={r.emoji}
          className="rise"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            height: 24,
            padding: "0 8px",
            borderRadius: 8,
            background: "var(--dc-embed)",
            border: "1px solid var(--dc-divider)",
            fontSize: "0.875rem",
            color: "var(--dc-muted)",
          }}
        >
          <span>{r.emoji}</span>
          <span style={{ fontSize: "0.8125rem", fontWeight: 600 }}>{r.count}</span>
        </span>
      ))}
    </div>
  );
}

export function EphemeralNote() {
  return (
    <div style={{ marginTop: 4, fontSize: "0.75rem", color: "var(--dc-muted)" }}>
      Only you can see this •{" "}
      <span style={{ color: "var(--dc-link)" }}>Dismiss message</span>
    </div>
  );
}

export function SystemJoin({ name, timestamp = "Today at 11:42 AM" }: { name: string; timestamp?: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "8px 16px" }}>
      <span style={{ width: 40, display: "grid", placeItems: "center", flex: "none" }}>
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
          <path d="M2 8h9M7.5 4 11.5 8l-4 4" stroke="var(--dc-green)" strokeWidth="2" fill="none" />
        </svg>
      </span>
      <span style={{ fontSize: "0.9375rem", color: "var(--dc-muted)" }}>
        <span style={{ color: "var(--dc-text-strong)", fontWeight: 500 }}>{name}</span> joined the party.{" "}
        <span style={{ fontSize: "0.75rem", color: "var(--dc-faint)" }}>{timestamp}</span>
      </span>
    </div>
  );
}

export function ChannelDivider({ channel }: { channel: string }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 8,
        margin: "8px 16px",
        fontSize: "0.75rem",
        fontWeight: 600,
        color: "var(--dc-faint)",
      }}
    >
      <span style={{ flex: 1, height: 1, background: "var(--dc-divider)" }} />
      <span>#{channel}</span>
      <span style={{ flex: 1, height: 1, background: "var(--dc-divider)" }} />
    </div>
  );
}

export function TypingIndicator({ name }: { name: string | null }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 6,
        height: 24,
        padding: "0 16px",
        fontSize: "0.8125rem",
        color: "var(--dc-text)",
        visibility: name ? "visible" : "hidden",
      }}
    >
      <span style={{ display: "inline-flex", gap: 3 }}>
        {[0, 1, 2].map((i) => (
          <span key={i} className="dc-typing-dot" style={{ animationDelay: `${i * 160}ms` }} />
        ))}
      </span>
      <span>
        <strong style={{ color: "var(--dc-text-strong)" }}>{name}</strong> is typing…
      </span>
    </div>
  );
}

export function Removed({ children }: { children: ReactNode }) {
  return <div className="dc-removed">{children}</div>;
}

export function MessageBody({ content, embed }: { content?: string | null; embed?: Embed | null }) {
  return (
    <>
      {content && content.trim() ? <div>{renderMarkdown(content)}</div> : null}
      {embed ? <EmbedView embed={embed} /> : null}
    </>
  );
}

export function DiscordPreview({
  botName = "benny",
  content,
  embed,
  channelName,
  timestamp = "Today at 11:42 AM",
  className,
}: {
  botName?: string;
  content?: string | null;
  embed?: Embed | null;
  channelName?: string;
  timestamp?: string;
  className?: string;
}) {
  const hasContent = Boolean(content && content.trim());
  const empty = !hasContent && !embed;

  return (
    <div
      className={`discord ${className ?? ""}`}
      style={{ borderRadius: 8, overflow: "hidden", border: "1px solid var(--dc-deep)" }}
    >
      {channelName ? <ChannelHeader name={channelName} /> : null}

      <div style={{ padding: "8px 0" }}>
        <MessageRow author={{ kind: "bot", name: botName }} timestamp={timestamp}>
          {empty ? (
            <div style={{ color: "var(--dc-faint)", fontStyle: "italic" }}>
              Nothing to preview yet. Type a message or add an embed.
            </div>
          ) : (
            <MessageBody content={content} embed={embed} />
          )}
        </MessageRow>
      </div>
    </div>
  );
}

export function ChannelHeader({ name, children }: { name: string; children?: ReactNode }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 8,
        padding: "10px 16px",
        borderBottom: "1px solid var(--dc-deep)",
        color: "var(--dc-text-strong)",
        fontWeight: 600,
        fontSize: "0.9375rem",
        background: "var(--dc-chat)",
      }}
    >
      <span style={{ color: "var(--dc-faint)", fontSize: "1.25rem", fontWeight: 400 }}>#</span>
      {name}
      {children ? <span style={{ marginLeft: "auto" }}>{children}</span> : null}
    </div>
  );
}

/** A labelled frame around the preview, used by the dashboard forms. */
export function PreviewFrame({
  label = "Discord preview",
  children,
}: {
  label?: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-2.5">
      <div className="flex items-center gap-2">
        <span className="eyebrow text-ink-faint">{label}</span>
        <span className="inline-flex items-center gap-1.5 font-mono text-[0.625rem] uppercase tracking-[0.16em] text-signal-deep">
          <span className="size-1.5 rounded-full bg-signal [animation:armed-pulse_2s_ease-in-out_infinite]" />
          live
        </span>
      </div>
      {children}
    </div>
  );
}
