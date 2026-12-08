import { ImageResponse } from "next/og";

export const alt = "benny: moderation and community tools for Discord";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const canvas = "#181825";
const line = "#2a2b3d";
const signal = "#f38ba8";
const onSignal = "#11111b";
const inkBright = "#cdd6f4";
const inkMuted = "#a6adc8";

const MODULES = ["Moderation", "Automod", "Sentinel", "Welcome", "Levels", "Giveaways", "Music"];

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 80,
          background: canvas,
          color: inkBright,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <svg width="72" height="72" viewBox="0 0 28 28" fill="none">
            <rect width="28" height="28" rx="7" fill={signal} />
            <circle cx="14" cy="14" r="3.25" fill={onSignal} />
            <circle cx="14" cy="14" r="7" stroke={onSignal} strokeWidth="1.75" />
          </svg>
          <span style={{ fontSize: 48, fontWeight: 600, letterSpacing: "-0.03em" }}>benny</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <span style={{ maxWidth: 900, fontSize: 72, fontWeight: 600, lineHeight: 1.05, letterSpacing: "-0.04em" }}>
            Run your Discord server with one bot.
          </span>
          <span style={{ fontSize: 30, color: inkMuted }}>Configured from a web dashboard.</span>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
          {MODULES.map((m) => (
            <span
              key={m}
              style={{
                display: "flex",
                padding: "10px 18px",
                border: `1px solid ${line}`,
                borderRadius: 12,
                fontSize: 24,
                color: inkMuted,
              }}
            >
              {m}
            </span>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
