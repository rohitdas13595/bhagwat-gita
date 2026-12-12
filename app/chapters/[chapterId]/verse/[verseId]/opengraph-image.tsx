import { ImageResponse } from "next/og";
import chaptersData from "@/data/chapters.json";
import versesData from "@/data/verse.json";
import { OgCard, ogContentType, ogSize } from "@/lib/og-image";

export const alt = "Bhagavad Gita verse cover";
export const size = ogSize;
export const contentType = ogContentType;

export default async function VerseOpenGraphImage({
  params,
}: {
  params: Promise<{ chapterId: string; verseId: string }>;
}) {
  const { chapterId, verseId } = await params;
  const chapterNumber = parseInt(chapterId, 10);
  const verseNumber = parseInt(verseId, 10);

  const chapter = chaptersData.find((c) => c.chapter_number === chapterNumber);
  const verse = versesData.find(
    (v) => v.chapter_number === chapterNumber && v.verse_number === verseNumber,
  );

  if (!chapter || !verse) {
    return new ImageResponse(
      (
        <OgCard
          eyebrow="Bhagavad Gita"
          title="Verse not found"
          subtitle="Explore all 18 chapters and 700 verses."
        />
      ),
      { ...size },
    );
  }

  // Satori renders Latin text reliably with the bundled default font, so the
  // card leads with the transliteration rather than the Devanagari text.
  const firstLine = (verse.transliteration || "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)[0];

  return new ImageResponse(
    (
      <OgCard
        eyebrow={`Verse ${chapterNumber}.${verseNumber} · ${chapter.name_translation}`}
        title={firstLine || `Bhagavad Gita ${chapterNumber}.${verseNumber}`}
        subtitle={
          chapter.name_meaning
            ? `${chapter.name_meaning} · Chapter ${chapterNumber}`
            : `Chapter ${chapterNumber}`
        }
      />
    ),
    { ...size },
  );
}
