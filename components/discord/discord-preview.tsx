import type { ReactNode } from "react";
import { Mark } from "@/components/brand/logo";
import { renderMarkdown, renderInline } from "./markdown";

/* ============================================================================
   Discord message preview — renders what benny actually posts, in Discord's
   own dark-theme styling, so members see the real thing before saving.
   ============================================================================ */

type EmbedField = { name?: string; value?: string; inline?: boolean };
type Embed = {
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

/** Parse an embed JSON string defensively. Returns null on anything unusable. */
export function parseEmbed(raw: string | null | undefined): Embed | null {
  if (!raw || !raw.trim()) return null;
  try {
    const v = JSON.parse(raw);
    if (v && typeof v === "object" && !Array.isArray(v)) {
      // Some tools wrap the embed under an `embed` / `embeds[0]` key.
      if (v.embeds && Array.isArray(v.embeds)) return v.embeds[0] ?? null;
      if (v.embed && typeof v.embed === "object") return v.embed;
      return v;
    }
  } catch {
    /* invalid JSON — caller surfaces the error; preview just hides the embed */
  }
  return null;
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

function EmbedView({ embed }: { embed: Embed }) {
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
      {channelName ? (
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
          {channelName}
        </div>
      ) : null}

      <div style={{ display: "flex", gap: 16, padding: "16px" }}>
        <BotAvatar />
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 2 }}>
            <span style={{ fontSize: "1rem", fontWeight: 500, color: "var(--dc-text-strong)" }}>
              {botName}
            </span>
            <AppBadge />
            <span style={{ fontSize: "0.75rem", color: "var(--dc-faint)" }}>{timestamp}</span>
          </div>

          {empty ? (
            <div style={{ color: "var(--dc-faint)", fontStyle: "italic", fontSize: "0.9375rem" }}>
              Nothing to preview yet — type a message or add an embed.
            </div>
          ) : (
            <div style={{ fontSize: "0.9375rem", color: "var(--dc-text)" }}>
              {hasContent ? <div>{renderMarkdown(content!)}</div> : null}
              {embed ? <EmbedView embed={embed} /> : null}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/** Convenience wrapper used by the dashboard — a labelled frame around the preview. */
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
