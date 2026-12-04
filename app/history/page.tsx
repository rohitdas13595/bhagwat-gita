"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, BookOpen, Clock, History } from "lucide-react";
import chaptersData from "@/data/chapters.json";
import versesData from "@/data/verse.json";
import { useGitaStore } from "@/store/useGitaStore";

function formatRelativeTime(visitedAt: number): string {
  const seconds = Math.floor((Date.now() - visitedAt) / 1000);
  if (seconds < 60) return "Just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) {
    return minutes === 1 ? "1 minute ago" : `${minutes} minutes ago`;
  }
  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    return hours === 1 ? "1 hour ago" : `${hours} hours ago`;
  }
  const days = Math.floor(hours / 24);
  if (days < 7) {
    return days === 1 ? "1 day ago" : `${days} days ago`;
  }
  return new Date(visitedAt).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function HistoryPage() {
  const [mounted, setMounted] = useState(false);
  const history = useGitaStore((state) => state.history);
  const progress = useGitaStore((state) => state.progress);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const historyItems = history.map((entry) => {
    const chapter = chaptersData.find(
      (c) => c.chapter_number === entry.chapterId,
    );
    const verse = versesData.find(
      (v) =>
        v.chapter_number === entry.chapterId &&
        v.verse_number === entry.verseId,
    );
    return {
      ...entry,
      chapterTitle: chapter?.name_translation ?? `Chapter ${entry.chapterId}`,
      transliteration: verse?.transliteration,
    };
  });

  return (
    <div className="flex flex-col gap-10 pb-24 animate-in fade-in duration-700 max-w-5xl mx-auto w-full">
      <div className="relative overflow-hidden rounded-2xl border border-zinc-200 dark:border-[#222] bg-zinc-50 dark:bg-gradient-to-br dark:from-[#1b1229] dark:to-[#0A0A0A] p-10 md:p-14 mb-4 shadow-sm dark:shadow-none">
        <div className="flex items-center gap-4 mb-4">
          <History className="w-10 h-10 text-[#A87FFB]" />
          <h1 className="text-4xl md:text-5xl font-bold font-serif text-black dark:text-white">
            Reading History
          </h1>
        </div>
        <p className="text-lg text-zinc-600 dark:text-zinc-300">
          Verses you have opened recently, so you can pick up where you left
          off.
        </p>
      </div>

      {progress && (
        <Link
          href={`/chapters/${progress.chapterId}/verse/${progress.verseId}`}
          className="block p-6 rounded-xl border border-[#A87FFB]/40 bg-[#A87FFB]/10 hover:bg-[#A87FFB]/15 transition-colors"
        >
          <span className="text-xs font-bold text-[#A87FFB] uppercase tracking-widest">
            Continue reading
          </span>
          <p className="mt-2 text-xl font-serif font-semibold text-black dark:text-white">
            Chapter {progress.chapterId}, Verse {progress.verseId}
          </p>
        </Link>
      )}

      {historyItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-16 text-center text-zinc-500 border border-zinc-200 dark:border-[#222] rounded-xl bg-zinc-50 dark:bg-[#121212]">
          <BookOpen className="w-16 h-16 mb-6 opacity-30" />
          <p className="text-2xl font-serif text-black dark:text-white mb-2">
            No history yet
          </p>
          <p className="text-lg mb-8 max-w-md">
            Open any verse while reading — it will show up here automatically.
          </p>
          <Link
            href="/chapters"
            className="bg-[#A87FFB] hover:bg-[#9265f0] text-white px-8 py-3 rounded-full font-bold transition-colors"
          >
            Browse Chapters
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {historyItems.map((item, idx) => (
            <Link
              key={`history-${item.chapterId}-${item.verseId}-${item.visitedAt}-${idx}`}
              href={`/chapters/${item.chapterId}/verse/${item.verseId}`}
              className="block p-6 rounded-xl border border-zinc-200 dark:border-[#222] bg-white dark:bg-[#121212] hover:-translate-y-0.5 hover:border-zinc-300 dark:hover:border-zinc-700 transition-all group shadow-sm dark:shadow-none"
            >
              <div className="flex justify-between items-start gap-4 mb-3">
                <span className="text-xs font-bold text-[#A87FFB] px-2 py-1 bg-[#A87FFB]/10 rounded uppercase">
                  Ch {item.chapterId}.{item.verseId}
                </span>
                <span className="flex items-center gap-1.5 text-sm text-zinc-500 shrink-0">
                  <Clock className="w-4 h-4" />
                  {formatRelativeTime(item.visitedAt)}
                </span>
              </div>
              <h2 className="font-semibold text-lg text-black dark:text-white mb-1">
                {item.chapterTitle}
              </h2>
              {item.transliteration && (
                <p className="font-serif text-zinc-600 dark:text-zinc-400 line-clamp-2">
                  {item.transliteration}
                </p>
              )}
              <span className="mt-4 flex items-center gap-2 text-sm font-bold text-zinc-500 group-hover:text-[#A87FFB] transition-colors">
                Open verse <ArrowRight className="w-4 h-4" />
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}