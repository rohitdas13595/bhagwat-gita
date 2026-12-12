import { ImageResponse } from "next/og";
import chaptersData from "@/data/chapters.json";
import { OgCard, ogContentType, ogSize } from "@/lib/og-image";

export const alt = "Bhagavad Gita chapter cover";
export const size = ogSize;
export const contentType = ogContentType;

export default async function ChapterOpenGraphImage({
  params,
}: {
  params: Promise<{ chapterId: string }>;
}) {
  const { chapterId } = await params;
  const chapterNumber = parseInt(chapterId, 10);
  const chapter = chaptersData.find((c) => c.chapter_number === chapterNumber);

  if (!chapter) {
    return new ImageResponse(
      (
        <OgCard
          eyebrow="Bhagavad Gita"
          title="Chapter not found"
          subtitle="Explore all 18 chapters and 700 verses."
        />
      ),
      { ...size },
    );
  }

  return new ImageResponse(
    (
      <OgCard
        eyebrow={`Chapter ${chapter.chapter_number} · ${chapter.verses_count} Verses`}
        title={chapter.name_translation}
        subtitle={
          chapter.name_meaning
            ? `${chapter.name_meaning} — ${chapter.chapter_summary}`
            : chapter.chapter_summary
        }
      />
    ),
    { ...size },
  );
}
