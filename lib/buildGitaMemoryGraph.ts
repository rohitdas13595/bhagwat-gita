import chaptersData from "@/data/chapters.json";
import versesData from "@/data/verse.json";
import conceptsFile from "@/data/gita-concepts.json";

export type GitaGraphNodeType = "concept" | "chapter" | "verse";

export interface GitaGraphNode {
  id: string;
  label: string;
  type: GitaGraphNodeType;
  chapterId?: number;
  verseId?: number;
  transliteration?: string;
  group?: number;
}

export interface GitaGraphLink {
  source: string;
  target: string;
  relation: "contains" | "follows" | "relates" | "concept_link";
}

export interface GitaMemoryGraph {
  nodes: GitaGraphNode[];
  links: GitaGraphLink[];
  meta: {
    nodeCount: number;
    linkCount: number;
    verseCount: number;
    chapterCount: number;
    conceptCount: number;
  };
}

interface ConceptEntry {
  id: string;
  label: string;
  chapters: number[];
  relatedConcepts?: string[];
}

export function buildGitaMemoryGraph(): GitaMemoryGraph {
  const nodes: GitaGraphNode[] = [];
  const links: GitaGraphLink[] = [];
  const concepts = conceptsFile.concepts as ConceptEntry[];

  for (const concept of concepts) {
    nodes.push({
      id: `concept:${concept.id}`,
      label: concept.label,
      type: "concept",
    });
  }

  const sortedChapters = [...chaptersData].sort(
    (a, b) => a.chapter_number - b.chapter_number,
  );

  for (const chapter of sortedChapters) {
    const n = chapter.chapter_number;
    nodes.push({
      id: `chapter:${n}`,
      label: chapter.name_translation,
      type: "chapter",
      chapterId: n,
      group: n,
    });
  }

  for (let i = 0; i < sortedChapters.length - 1; i++) {
    const from = sortedChapters[i].chapter_number;
    const to = sortedChapters[i + 1].chapter_number;
    links.push({
      source: `chapter:${from}`,
      target: `chapter:${to}`,
      relation: "follows",
    });
  }

  for (const verse of versesData) {
    const ch = verse.chapter_number;
    const v = verse.verse_number;
    nodes.push({
      id: `verse:${ch}:${v}`,
      label: `Ch ${ch} · V ${v}`,
      type: "verse",
      chapterId: ch,
      verseId: v,
      transliteration: verse.transliteration ?? undefined,
      group: ch,
    });
    links.push({
      source: `chapter:${ch}`,
      target: `verse:${ch}:${v}`,
      relation: "contains",
    });
  }

  for (const concept of concepts) {
    for (const ch of concept.chapters) {
      links.push({
        source: `concept:${concept.id}`,
        target: `chapter:${ch}`,
        relation: "relates",
      });
    }
    if (concept.relatedConcepts) {
      for (const related of concept.relatedConcepts) {
        links.push({
          source: `concept:${concept.id}`,
          target: `concept:${related}`,
          relation: "concept_link",
        });
      }
    }
  }

  const conceptCount = concepts.length;
  const chapterCount = sortedChapters.length;
  const verseCount = versesData.length;

  return {
    nodes,
    links,
    meta: {
      nodeCount: nodes.length,
      linkCount: links.length,
      verseCount,
      chapterCount,
      conceptCount,
    },
  };
}