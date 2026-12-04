import { ImageResponse } from "next/og";

export const alt = "Bhagavad Gita — Precision in Wisdom";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          justifyContent: "center",
          padding: "80px",
          background: "linear-gradient(135deg, #0A0A0A 0%, #1b1229 50%, #0F0F0F 100%)",
          color: "#ffffff",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "24px",
            marginBottom: "40px",
          }}
        >
          <div
            style={{
              width: "88px",
              height: "88px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "#A87FFB",
              borderRadius: "16px",
            }}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="48"
              height="48"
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
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span
              style={{
                fontSize: "56px",
                fontWeight: 700,
                letterSpacing: "-0.02em",
              }}
            >
              Bhagavad Gita
            </span>
            <span
              style={{
                fontSize: "22px",
                fontWeight: 600,
                letterSpacing: "0.2em",
                textTransform: "uppercase",
                color: "#A87FFB",
                marginTop: "8px",
              }}
            >
              Precision in Wisdom
            </span>
          </div>
        </div>
        <p
          style={{
            fontSize: "28px",
            color: "#a1a1aa",
            maxWidth: "800px",
            lineHeight: 1.4,
          }}
        >
          Explore all 18 chapters and 700 verses — read, bookmark, and continue
          your journey.
        </p>
      </div>
    ),
    { ...size },
  );
}