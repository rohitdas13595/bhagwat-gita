import type { Metadata } from "next";
import { notFound } from "next/navigation";
import chaptersData from "@/data/chapters.json";
import versesData from "@/data/verse.json";
import translationData from "@/data/translation.json";
import { absoluteUrl, buildMetadata, jsonLd, summarize } from "@/lib/seo";
import { VerseView } from "./verse-view";

type VersePageProps = {
  params: Promise<{ chapterId: string; verseId: string }>;
};

export async function generateMetadata({
  params,
}: VersePageProps): Promise<Metadata> {
  const { chapterId, verseId } = await params;
  const chapterNumber = parseInt(chapterId, 10);
  const verseNumber = parseInt(verseId, 10);

  const chapter = chaptersData.find((c) => c.chapter_number === chapterNumber);
  const verse = versesData.find(
    (v) => v.chapter_number === chapterNumber && v.verse_number === verseNumber,
  );

  if (!chapter || !verse) {
    notFound();
  }

  const translations = (translationData as Array<{
    verse_id: number;
    lang: string;
    description: string;
  }>).filter((t) => t.verse_id === verse.id && t.lang === "english");

  const description = summarize(
    translations[0]?.description || verse.transliteration || "",
    240,
  );

  return buildMetadata({
    title: `Verse ${chapterNumber}.${verseNumber}: ${chapter.name_translation}`,
    description: `${description} — Bhagavad Gita ${chapterNumber}.${verseNumber} (${chapter.name_meaning}).`,
    path: `/chapters/${chapterNumber}/verse/${verseNumber}`,
    type: "article",
  });
}

export default async function VersePage({ params }: VersePageProps) {
  const { chapterId, verseId } = await params;
  const chapterNumber = parseInt(chapterId, 10);
  const verseNumber = parseInt(verseId, 10);

  const chapter = chaptersData.find((c) => c.chapter_number === chapterNumber);
  const verse = versesData.find(
    (v) => v.chapter_number === chapterNumber && v.verse_number === verseNumber,
  );

  if (!chapter || !verse) {
    notFound();
  }

  const verseUrl = absoluteUrl(
    `/chapters/${chapterNumber}/verse/${verseNumber}`,
  );
  const chapterUrl = absoluteUrl(`/chapters/${chapterNumber}`);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd({
          "@context": "https://schema.org",
          "@type": "CreativeWork",
          "@id": `${verseUrl}#verse`,
          name: `Bhagavad Gita ${chapterNumber}.${verseNumber}`,
          position: verseNumber,
          abstract: verse.transliteration?.trim(),
          text: verse.text?.trim(),
          url: verseUrl,
          isPartOf: {
            "@type": "Chapter",
            "@id": `${chapterUrl}#chapter`,
            name: chapter.name_translation,
            position: chapterNumber,
            isPartOf: {
              "@type": "Book",
              name: "Bhagavad Gita",
              url: absoluteUrl("/"),
            },
          },
        })}
      />
      <VerseView chapterId={chapterId} verseId={verseId} />
    </>
  );
}
