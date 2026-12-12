import { ImageResponse } from "next/og";
import chaptersData from "@/data/chapters.json";
import { OgCard, ogContentType, ogSize } from "@/lib/og-image";

export const alt = "Bhagavad Gita — all eighteen chapters";
export const size = ogSize;
export const contentType = ogContentType;

export default function ChaptersOpenGraphImage() {
  const totalVerses = chaptersData.reduce(
    (sum, chapter) => sum + chapter.verses_count,
    0,
  );

  return new ImageResponse(
    (
      <OgCard
        eyebrow={`${chaptersData.length} Chapters · ${totalVerses} Verses`}
        title="The Eighteen Chapters"
        subtitle="The complete index of the sacred dialogue between Sri Krishna and Arjuna, across Karma, Bhakti and Jnana Yoga."
      />
    ),
    { ...size },
  );
}
