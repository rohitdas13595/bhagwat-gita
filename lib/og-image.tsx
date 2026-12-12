import type { ReactElement } from "react";

export const ogSize = {
  width: 1200,
  height: 630,
};

export const ogContentType = "image/png";

const BRAND = "Bhagavad Gita";
const ACCENT = "#A87FFB";

function truncate(text: string, max: number): string {
  if (text.length <= max) return text;
  return `${text.slice(0, max).trimEnd()}…`;
}

/**
 * Shared Open Graph / Twitter card layout used by every `opengraph-image`
 * and `twitter-image` route so the brand stays consistent across the site.
 */
export function OgCard({
  eyebrow,
  title,
  subtitle,
  footer = "gita.rohituno.com",
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  footer?: string;
}): ReactElement {
  const titleSize =
    title.length > 60 ? 46 : title.length > 36 ? 56 : title.length > 22 ? 64 : 76;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "72px",
        background: "linear-gradient(135deg, #0A0A0A 0%, #1b1229 55%, #0F0F0F 100%)",
        color: "#ffffff",
        fontFamily: "sans-serif",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column" }}>
        {/* Brand row */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "20px",
            marginBottom: "56px",
          }}
        >
          <div
            style={{
              width: "72px",
              height: "72px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: ACCENT,
              borderRadius: "14px",
            }}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="40"
              height="40"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#ffffff"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
            </svg>
          </div>
          <span
            style={{
              fontSize: "30px",
              fontWeight: 700,
              letterSpacing: "-0.01em",
              color: "#ffffff",
            }}
          >
            {BRAND}
          </span>
        </div>

        {/* Eyebrow */}
        <span
          style={{
            fontSize: "22px",
            fontWeight: 700,
            letterSpacing: "0.22em",
            textTransform: "uppercase",
            color: ACCENT,
            marginBottom: "18px",
          }}
        >
          {truncate(eyebrow, 48)}
        </span>

        {/* Title */}
        <span
          style={{
            fontSize: `${titleSize}px`,
            fontWeight: 700,
            letterSpacing: "-0.02em",
            lineHeight: 1.1,
            color: "#ffffff",
            maxWidth: "1000px",
          }}
        >
          {truncate(title, 90)}
        </span>

        {/* Subtitle */}
        {subtitle ? (
          <span
            style={{
              fontSize: "26px",
              color: "#a1a1aa",
              lineHeight: 1.4,
              marginTop: "24px",
              maxWidth: "950px",
            }}
          >
            {truncate(subtitle, 170)}
          </span>
        ) : null}
      </div>

      {/* Footer */}
      <span
        style={{
          fontSize: "22px",
          fontWeight: 600,
          letterSpacing: "0.14em",
          textTransform: "uppercase",
          color: "#71717a",
        }}
      >
        {footer}
      </span>
    </div>
  );
}
