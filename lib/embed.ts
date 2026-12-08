/**
 * The structured form of a welcome/goodbye embed. It covers exactly the keys
 * the bot reads (benny-rs `render_embed`), so any
 * other key means the JSON has to stay raw to round-trip.
 */

export type EmbedDraftField = { name: string; value: string; inline: boolean };

export type EmbedDraft = {
  title: string;
  url: string;
  description: string;
  color: number | null;
  authorName: string;
  authorIcon: string;
  fields: EmbedDraftField[];
  footer: string;
  footerIcon: string;
  /** An ISO-8601 instant, or "" for none. */
  timestamp: string;
  thumbnail: string;
  image: string;
};

export type EmbedSource =
  | { kind: "draft"; draft: EmbedDraft }
  | { kind: "custom" }
  | { kind: "invalid"; error: string };

export const EMPTY_EMBED: EmbedDraft = {
  title: "",
  url: "",
  description: "",
  color: null,
  authorName: "",
  authorIcon: "",
  fields: [],
  footer: "",
  footerIcon: "",
  timestamp: "",
  thumbnail: "",
  image: "",
};

/** Discord's embed limits, in characters (and fields). */
export const EMBED_LIMITS = {
  title: 256,
  description: 4096,
  author: 256,
  footer: 2048,
  fieldName: 256,
  fieldValue: 1024,
  fields: 25,
  total: 6000,
} as const;

const TOP_LEVEL_KEYS = [
  "title",
  "url",
  "description",
  "color",
  "author",
  "fields",
  "footer",
  "thumbnail",
  "image",
  "timestamp",
];

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function hasOnlyKeys(o: Record<string, unknown>, keys: string[]): boolean {
  return Object.keys(o).every((k) => keys.includes(k));
}

/** A string key: "" when absent, null when it holds anything else. */
function readString(o: Record<string, unknown>, key: string): string | null {
  const v = o[key];
  if (v === undefined) return "";
  return typeof v === "string" ? v : null;
}

/** A `{ [inner]: string }` object key, like `{ "url": "…" }`. */
function readNested(o: Record<string, unknown>, key: string, inner: string): string | null {
  const v = o[key];
  if (v === undefined) return "";
  if (!isRecord(v) || !hasOnlyKeys(v, [inner])) return null;
  return readString(v, inner);
}

function readColor(v: unknown): number | null | undefined {
  if (v === undefined) return null;
  if (typeof v === "number" && Number.isInteger(v) && v >= 0 && v <= 0xffffff) return v;
  return undefined;
}

function readFields(v: unknown): EmbedDraftField[] | null {
  if (v === undefined) return [];
  if (!Array.isArray(v)) return null;
  const fields: EmbedDraftField[] = [];
  for (const f of v) {
    if (!isRecord(f) || !hasOnlyKeys(f, ["name", "value", "inline"])) return null;
    const name = readString(f, "name");
    const value = readString(f, "value");
    const inline = f.inline ?? false;
    if (name === null || value === null || typeof inline !== "boolean") return null;
    fields.push({ name, value, inline });
  }
  return fields;
}

/** An `{ [label]: string, icon_url: string }` object, like the author or footer. */
function readWithIcon(v: unknown, label: string): { label: string; icon: string } | null {
  if (v === undefined) return { label: "", icon: "" };
  if (!isRecord(v) || !hasOnlyKeys(v, [label, "icon_url"])) return null;
  const text = readString(v, label);
  const icon = readString(v, "icon_url");
  if (text === null || icon === null) return null;
  return { label: text, icon };
}

/** A fixed instant; TagScript or anything unparseable stays raw-only. */
function readTimestamp(v: unknown): string | null {
  if (v === undefined) return "";
  if (typeof v !== "string" || v.includes("{") || Number.isNaN(Date.parse(v))) return null;
  return v;
}

/** Classify a stored embed_json string: builder-editable, valid but raw-only, or invalid. */
export function readEmbed(raw: string): EmbedSource {
  if (!raw.trim()) return { kind: "draft", draft: EMPTY_EMBED };
  let v: unknown;
  try {
    v = JSON.parse(raw);
  } catch {
    return { kind: "invalid", error: "Embed is not valid JSON." };
  }
  if (!isRecord(v)) return { kind: "invalid", error: "Embed must be a JSON object." };
  if (!hasOnlyKeys(v, TOP_LEVEL_KEYS)) return { kind: "custom" };

  const title = readString(v, "title");
  const url = readString(v, "url");
  const description = readString(v, "description");
  const color = readColor(v.color);
  const author = readWithIcon(v.author, "name");
  const fields = readFields(v.fields);
  const footer = readWithIcon(v.footer, "text");
  const timestamp = readTimestamp(v.timestamp);
  const thumbnail = readNested(v, "thumbnail", "url");
  const image = readNested(v, "image", "url");
  if (
    title === null ||
    url === null ||
    description === null ||
    color === undefined ||
    author === null ||
    fields === null ||
    footer === null ||
    timestamp === null ||
    thumbnail === null ||
    image === null
  )
    return { kind: "custom" };

  return {
    kind: "draft",
    draft: {
      title,
      url,
      description,
      color,
      authorName: author.label,
      authorIcon: author.icon,
      fields,
      footer: footer.label,
      footerIcon: footer.icon,
      timestamp,
      thumbnail,
      image,
    },
  };
}

/** Serialize a draft to embed_json, omitting empty keys. An empty draft is "". */
export function writeEmbed(d: EmbedDraft): string {
  const out: Record<string, unknown> = {};
  if (d.title) out.title = d.title;
  if (d.url) out.url = d.url;
  if (d.description) out.description = d.description;
  if (d.color !== null) out.color = d.color;
  if (d.authorName || d.authorIcon) {
    const author: Record<string, string> = {};
    if (d.authorName) author.name = d.authorName;
    if (d.authorIcon) author.icon_url = d.authorIcon;
    out.author = author;
  }
  if (d.fields.length > 0) out.fields = d.fields;
  if (d.footer || d.footerIcon) {
    const footer: Record<string, string> = {};
    if (d.footer) footer.text = d.footer;
    if (d.footerIcon) footer.icon_url = d.footerIcon;
    out.footer = footer;
  }
  if (d.thumbnail) out.thumbnail = { url: d.thumbnail };
  if (d.image) out.image = { url: d.image };
  if (d.timestamp) out.timestamp = d.timestamp;
  return Object.keys(out).length > 0 ? JSON.stringify(out, null, 2) : "";
}

export type EmbedErrors = {
  title: string | null;
  description: string | null;
  author: string | null;
  footer: string | null;
  fields: string | null;
  total: string | null;
  fieldErrors: { name: string | null; value: string | null }[];
};

function overLimit(text: string, max: number): string | null {
  return text.length > max ? `At most ${max} characters.` : null;
}

function requiredWithin(text: string, max: number): string | null {
  return text.trim() ? overLimit(text, max) : "Required.";
}

/** Characters Discord counts toward the 6000 total. */
export function embedLength(d: EmbedDraft): number {
  return (
    d.title.length +
    d.description.length +
    d.authorName.length +
    d.footer.length +
    d.fields.reduce((n, f) => n + f.name.length + f.value.length, 0)
  );
}

export function embedErrors(d: EmbedDraft): EmbedErrors {
  const total = embedLength(d);
  return {
    title: overLimit(d.title, EMBED_LIMITS.title),
    description: overLimit(d.description, EMBED_LIMITS.description),
    author:
      d.authorIcon && !d.authorName.trim()
        ? "Add an author name, or the icon won't show."
        : overLimit(d.authorName, EMBED_LIMITS.author),
    footer:
      d.footerIcon && !d.footer.trim()
        ? "Add footer text, or the icon won't show."
        : overLimit(d.footer, EMBED_LIMITS.footer),
    fields: d.fields.length > EMBED_LIMITS.fields ? `At most ${EMBED_LIMITS.fields} fields.` : null,
    total:
      total > EMBED_LIMITS.total
        ? `The embed is ${total} characters; Discord allows ${EMBED_LIMITS.total} in total.`
        : null,
    fieldErrors: d.fields.map((f) => ({
      name: requiredWithin(f.name, EMBED_LIMITS.fieldName),
      value: requiredWithin(f.value, EMBED_LIMITS.fieldValue),
    })),
  };
}

export function hasEmbedErrors(e: EmbedErrors): boolean {
  const { fieldErrors, ...rest } = e;
  return (
    Object.values(rest).some((v) => v !== null) ||
    fieldErrors.some((f) => f.name !== null || f.value !== null)
  );
}

export function colorToHex(color: number): string {
  return `#${color.toString(16).padStart(6, "0")}`;
}

/** Parse "#rrggbb" or "rrggbb"; null when it isn't a 6-digit hex color. */
export function hexToColor(hex: string): number | null {
  const m = /^#?([0-9a-fA-F]{6})$/.exec(hex.trim());
  return m ? parseInt(m[1], 16) : null;
}
