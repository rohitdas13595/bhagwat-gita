import { writeFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import { createRequire } from "module";

const require = createRequire(import.meta.url);
const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const chaptersData = require(join(root, "data/chapters.json"));
const versesData = require(join(root, "data/verse.json"));
const conceptsFile = require(join(root, "data/gita-concepts.json"));

function buildGitaMemoryGraph() {
  const nodes = [];
  const links = [];
  const concepts = conceptsFile.concepts;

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

  return {
    nodes,
    links,
    meta: {
      nodeCount: nodes.length,
      linkCount: links.length,
      verseCount: versesData.length,
      chapterCount: sortedChapters.length,
      conceptCount: concepts.length,
    },
  };
}

const graph = buildGitaMemoryGraph();
const outPath = join(root, "data/gita-memory-graph.json");
writeFileSync(outPath, JSON.stringify(graph));
console.log(
  `Wrote ${outPath} (${graph.meta.nodeCount} nodes, ${graph.meta.linkCount} links)`,
);