"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { Network, RotateCcw, Search } from "lucide-react";
import graphDataJson from "@/data/gita-memory-graph.json";
import {
  GitaMemoryGraph,
  type GitaMemoryGraphHandle,
} from "@/components/GitaMemoryGraph";
import type { GitaMemoryGraph as GitaMemoryGraphData } from "@/lib/buildGitaMemoryGraph";

const graphData = graphDataJson as GitaMemoryGraphData;
import type { GitaGraphNode } from "@/lib/buildGitaMemoryGraph";

function parseSearchQuery(raw: string): string | null {
  const q = raw.trim().toLowerCase();
  if (!q) return null;

  const verseMatch = q.match(/^(\d{1,2})\s*[.:\-]\s*(\d{1,3})$/);
  if (verseMatch) {
    return `verse:${verseMatch[1]}:${verseMatch[2]}`;
  }

  const chapterOnly = q.match(/^ch(?:apter)?\s*(\d{1,2})$/i) || q.match(/^(\d{1,2})$/);
  if (chapterOnly) {
    return `chapter:${chapterOnly[1]}`;
  }

  const node = graphData.nodes.find(
    (n) =>
      n.label.toLowerCase().includes(q) ||
      n.id.toLowerCase().includes(q) ||
      (n.transliteration?.toLowerCase().includes(q) ?? false),
  );
  return node?.id ?? null;
}

export default function MemoryGraphPage() {
  const router = useRouter();
  const { resolvedTheme } = useTheme();
  const graphRef = useRef<GitaMemoryGraphHandle>(null);

  const [mounted, setMounted] = useState(false);
  const [search, setSearch] = useState("");
  const [highlightNodeId, setHighlightNodeId] = useState<string | null>(null);
  const [highlightChapterId, setHighlightChapterId] = useState<number | null>(
    null,
  );
  const [selected, setSelected] = useState<GitaGraphNode | null>(null);

  useEffect(() => setMounted(true), []);

  const isDark = mounted && resolvedTheme === "dark";

  const resolvedSearchId = useMemo(() => parseSearchQuery(search), [search]);

  useEffect(() => {
    if (!resolvedSearchId) {
      if (!search.trim()) {
        setHighlightNodeId(null);
        setHighlightChapterId(null);
      }
      return;
    }
    if (resolvedSearchId.startsWith("chapter:")) {
      const ch = Number(resolvedSearchId.split(":")[1]);
      setHighlightChapterId(ch);
      setHighlightNodeId(`chapter:${ch}`);
      graphRef.current?.focusNode(`chapter:${ch}`);
      return;
    }
    setHighlightChapterId(null);
    setHighlightNodeId(resolvedSearchId);
    graphRef.current?.focusNode(resolvedSearchId);
  }, [resolvedSearchId, search]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const id = parseSearchQuery(search);
    if (id) {
      setHighlightNodeId(id.startsWith("chapter:") ? id : id);
      if (id.startsWith("chapter:")) {
        setHighlightChapterId(Number(id.split(":")[1]));
      } else {
        setHighlightChapterId(null);
      }
      graphRef.current?.focusNode(id);
    }
  };

  const onNodeSelect = useCallback((node: GitaGraphNode | null) => {
    setSelected(node);
    if (!node) {
      setHighlightNodeId(null);
      setHighlightChapterId(null);
      return;
    }
    setHighlightNodeId(node.id);
    if (node.type === "chapter" && node.chapterId) {
      setHighlightChapterId(node.chapterId);
    } else if (node.type === "concept") {
      setHighlightChapterId(null);
    }
  }, []);

  const onVerseNavigate = useCallback(
    (chapterId: number, verseId: number) => {
      router.push(`/chapters/${chapterId}/verse/${verseId}`);
    },
    [router],
  );

  if (!mounted) return null;

  return (
    <div className="flex flex-col gap-6 pb-24 animate-in fade-in duration-700 max-w-6xl mx-auto w-full">
      <div className="relative overflow-hidden rounded-2xl border border-zinc-200 dark:border-[#222] bg-white dark:bg-gradient-to-br dark:from-[#1b1229] dark:to-[#0A0A0A] p-8 md:p-10 shadow-sm dark:shadow-none">
        <div className="flex items-center gap-3 mb-3">
          <Network className="w-9 h-9 text-[#A87FFB]" />
          <h1 className="text-3xl md:text-4xl font-bold font-serif text-black dark:text-white">
            Memory Graph
          </h1>
        </div>
        <p className="text-zinc-600 dark:text-zinc-300 max-w-3xl">
          An interactive map of all 18 chapters, {graphData.meta.verseCount}{" "}
          verses, and key teachings. Pan and zoom; click a verse to read it.
          Search with{" "}
          <code className="text-sm bg-zinc-100 dark:bg-zinc-900 px-1.5 py-0.5 rounded">
            2.47
          </code>{" "}
          or{" "}
          <code className="text-sm bg-zinc-100 dark:bg-zinc-900 px-1.5 py-0.5 rounded">
            chapter 3
          </code>
          .
        </p>
        <p className="text-sm text-zinc-500 mt-2">
          {graphData.meta.nodeCount} nodes · {graphData.meta.linkCount} connections
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-4 lg:items-stretch min-h-[min(70dvh,640px)]">
        <div className="flex-1 flex flex-col gap-3 min-h-[420px]">
          <form
            onSubmit={handleSearchSubmit}
            className="flex flex-col sm:flex-row gap-2"
          >
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search verse (2.47), chapter, or theme…"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-zinc-200 dark:border-[#333] bg-white dark:bg-[#121212] text-black dark:text-white outline-none focus:ring-2 focus:ring-[#A87FFB]/40"
              />
            </div>
            <button
              type="button"
              onClick={() => graphRef.current?.zoomToFit()}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-zinc-200 dark:border-[#333] bg-zinc-50 dark:bg-[#121212] text-sm font-semibold hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              Reset view
            </button>
          </form>

          <GitaMemoryGraph
            ref={graphRef}
            isDark={isDark}
            highlightNodeId={highlightNodeId}
            highlightChapterId={highlightChapterId}
            onNodeSelect={onNodeSelect}
            onVerseNavigate={onVerseNavigate}
          />
        </div>

        <aside className="lg:w-72 shrink-0 flex flex-col gap-4 p-5 rounded-xl border border-zinc-200 dark:border-[#222] bg-white dark:bg-[#121212]">
          <div>
            <h2 className="text-sm font-bold uppercase tracking-widest text-zinc-500 mb-3">
              Legend
            </h2>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-gradient-to-br from-[#FFD43B] to-[#A87FFB]" />
                Theme / character (unique hue)
              </li>
              <li className="flex items-center gap-2">
                <span
                  className="w-3 h-3 rounded-full"
                  style={{
                    background:
                      "linear-gradient(90deg, #FF5C7A, #339AF0, #51CF66, #CC5DE8)",
                  }}
                />
                Chapters (18 colors)
              </li>
              <li className="flex items-center gap-2">
                <span
                  className="w-3 h-3 rounded-full opacity-90"
                  style={{
                    background:
                      "linear-gradient(135deg, #22B8CF 0%, #845EF7 100%)",
                  }}
                />
                Verses match their chapter color
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-bold uppercase tracking-widest text-zinc-500 mb-2">
              Selection
            </h2>
            {selected ? (
              <div className="text-sm text-zinc-700 dark:text-zinc-300">
                <p className="font-semibold text-black dark:text-white mb-1">
                  {selected.label}
                </p>
                <p className="capitalize text-zinc-500">{selected.type}</p>
                {selected.transliteration && (
                  <p className="mt-2 font-serif italic text-xs leading-relaxed line-clamp-4">
                    {selected.transliteration}
                  </p>
                )}
                {selected.type === "verse" &&
                  selected.chapterId &&
                  selected.verseId && (
                    <button
                      type="button"
                      onClick={() =>
                        onVerseNavigate(selected.chapterId!, selected.verseId!)
                      }
                      className="mt-3 text-[#A87FFB] font-semibold text-xs hover:underline"
                    >
                      Open verse →
                    </button>
                  )}
              </div>
            ) : (
              <p className="text-sm text-zinc-500">
                Click a node to inspect. Verse clicks open the reader.
              </p>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}