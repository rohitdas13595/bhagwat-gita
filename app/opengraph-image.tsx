import { ImageResponse } from "next/og";
import { OgCard, ogContentType, ogSize } from "@/lib/og-image";

export const alt = "Bhagavad Gita — Precision in Wisdom";
export const size = ogSize;
export const contentType = ogContentType;

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <OgCard
        eyebrow="Precision in Wisdom"
        title="Bhagavad Gita"
        subtitle="Explore all 18 chapters and 700 verses — read, listen, bookmark, and continue your journey."
      />
    ),
    { ...size },
  );
}
