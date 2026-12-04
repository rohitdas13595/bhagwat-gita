"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import dynamic from "next/dynamic";
import graphDataJson from "@/data/gita-memory-graph.json";
import type {
  GitaGraphLink,
  GitaGraphNode,
  GitaMemoryGraph as GitaMemoryGraphData,
} from "@/lib/buildGitaMemoryGraph";
import {
  chapterVibrantColor,
  conceptVibrantColor,
  withAlpha,
} from "@/lib/gitaGraphColors";

const graphData = graphDataJson as GitaMemoryGraphData;

const ForceGraph2D = dynamic(() => import("react-force-graph-2d"), {
  ssr: false,
});

type GraphNode = GitaGraphNode & {
  x?: number;
  y?: number;
  fx?: number;
  fy?: number;
};

export interface GitaMemoryGraphHandle {
  zoomToFit: (durationMs?: number) => void;
  focusNode: (nodeId: string) => void;
}

interface GitaMemoryGraphProps {
  isDark: boolean;
  highlightNodeId: string | null;
  highlightChapterId: number | null;
  onNodeSelect: (node: GitaGraphNode | null) => void;
  onVerseNavigate: (chapterId: number, verseId: number) => void;
}

const CHAPTER_RING_RADIUS = 200;

function nodeSize(node: GraphNode): number {
  if (node.type === "concept") return 11;
  if (node.type === "chapter") return 8;
  return 2.5;
}

function linkEndpointId(endpoint: string | { id?: string | number }): string {
  if (typeof endpoint === "string") return endpoint;
  if (endpoint?.id !== undefined) return String(endpoint.id);
  return "";
}

function baseNodeColor(node: GraphNode): string {
  if (node.type === "concept") {
    const id = node.id.replace("concept:", "");
    return conceptVibrantColor(id);
  }
  if (node.type === "chapter" && node.chapterId) {
    return chapterVibrantColor(node.chapterId);
  }
  if (node.type === "verse" && node.chapterId) {
    return chapterVibrantColor(node.chapterId);
  }
  return "#A87FFB";
}

export const GitaMemoryGraph = forwardRef<
  GitaMemoryGraphHandle,
  GitaMemoryGraphProps
>(function GitaMemoryGraph(
  {
    isDark,
    highlightNodeId,
    highlightChapterId,
    onNodeSelect,
    onVerseNavigate,
  },
  ref,
) {
  const fgRef = useRef<{ zoomToFit: (ms?: number, pad?: number) => void; centerAt: (x?: number, y?: number, ms?: number) => void; zoom: (zoom?: number, ms?: number) => void } | undefined>(undefined);
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 520 });

  const prepared = useMemo(() => {
    const nodes: GraphNode[] = graphData.nodes.map((n) => ({ ...n }));
    const links = graphData.links.map((l) => ({ ...l }));

    const chapters = nodes.filter((n) => n.type === "chapter");
    chapters.forEach((node, i) => {
      const angle = (2 * Math.PI * i) / chapters.length - Math.PI / 2;
      node.fx = CHAPTER_RING_RADIUS * Math.cos(angle);
      node.fy = CHAPTER_RING_RADIUS * Math.sin(angle);
    });

    return { nodes, links };
  }, []);

  const adjacency = useMemo(() => {
    const map = new Map<string, Set<string>>();
    const add = (a: string, b: string) => {
      if (!map.has(a)) map.set(a, new Set());
      map.get(a)!.add(b);
    };
    for (const link of prepared.links) {
      const s = link.source as string;
      const t = link.target as string;
      add(s, t);
      add(t, s);
    }
    return map;
  }, [prepared.links]);

  const activeNeighborIds = useMemo(() => {
    const set = new Set<string>();
    if (!highlightNodeId) return set;
    set.add(highlightNodeId);
    const neighbors = adjacency.get(highlightNodeId);
    if (neighbors) {
      for (const id of neighbors) set.add(id);
    }
    return set;
  }, [highlightNodeId, adjacency]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const ro = new ResizeObserver((entries) => {
      const { width, height } = entries[0].contentRect;
      if (width > 0 && height > 0) {
        setDimensions({ width, height });
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const t = window.setTimeout(() => {
      fgRef.current?.zoomToFit(400, 48);
    }, 800);
    return () => window.clearTimeout(t);
  }, [dimensions.width, dimensions.height]);

  useEffect(() => {
    const t = window.setTimeout(() => {
      const linkForce = (
        fgRef.current as { d3Force?: (name: string) => unknown } | undefined
      )?.d3Force?.("link") as
        | { distance: (fn: (l: GitaGraphLink) => number) => void }
        | undefined;
      linkForce?.distance((link) => {
        switch (link.relation) {
          case "contains":
            return 22;
          case "follows":
            return 100;
          case "relates":
            return 140;
          case "concept_link":
            return 90;
          default:
            return 50;
        }
      });
    }, 100);
    return () => window.clearTimeout(t);
  }, [prepared]);

  const zoomToFit = useCallback((durationMs = 400) => {
    fgRef.current?.zoomToFit(durationMs, 48);
  }, []);

  const focusNode = useCallback(
    (nodeId: string) => {
      const node = prepared.nodes.find((n) => n.id === nodeId);
      if (!node || node.x === undefined || node.y === undefined) return;
      const zoom = node.type === "verse" ? 5 : node.type === "chapter" ? 2.5 : 1.8;
      fgRef.current?.centerAt(node.x, node.y, 600);
      fgRef.current?.zoom(zoom, 600);
    },
    [prepared.nodes],
  );

  useImperativeHandle(ref, () => ({ zoomToFit, focusNode }), [
    zoomToFit,
    focusNode,
  ]);

  const getNodeColor = useCallback(
    (node: GraphNode) => {
      const base = baseNodeColor(node);
      const dimAlpha = isDark ? 0.12 : 0.18;

      if (highlightChapterId !== null && node.type === "verse") {
        if (node.chapterId !== highlightChapterId) {
          return withAlpha(base, dimAlpha);
        }
      }

      if (highlightNodeId) {
        if (activeNeighborIds.has(node.id)) return base;
        return withAlpha(base, dimAlpha);
      }

      if (node.type === "verse") {
        return withAlpha(base, isDark ? 0.92 : 0.88);
      }

      return base;
    },
    [isDark, highlightNodeId, highlightChapterId, activeNeighborIds],
  );

  const handleNodeClick = useCallback(
    (node: object) => {
      const typed = node as GraphNode;
      onNodeSelect(typed);
      if (typed.type === "verse" && typed.chapterId && typed.verseId) {
        onVerseNavigate(typed.chapterId, typed.verseId);
        return;
      }
      focusNode(typed.id);
    },
    [onNodeSelect, onVerseNavigate, focusNode],
  );

  const resolveLinkColor = useCallback(
    (link: GitaGraphLink & {
      source?: string | { id?: string | number };
      target?: string | { id?: string | number };
    }) => {
      const sourceId = linkEndpointId(link.source ?? "");
      const targetId = linkEndpointId(link.target ?? "");

      if (link.relation === "contains") {
        const m = targetId.match(/^verse:(\d+):/);
        const ch = m ? Number(m[1]) : 0;
        return withAlpha(chapterVibrantColor(ch || 1), isDark ? 0.45 : 0.55);
      }
      if (link.relation === "follows") {
        const m = targetId.match(/^chapter:(\d+)/);
        const ch = m ? Number(m[1]) : 1;
        return withAlpha(chapterVibrantColor(ch), 0.85);
      }
      if (link.relation === "relates") {
        const m = sourceId.match(/^concept:([^:]+)/);
        const id = m?.[1] ?? "krishna";
        return withAlpha(conceptVibrantColor(id), 0.7);
      }
      const sm = sourceId.match(/^concept:([^:]+)/);
      return withAlpha(conceptVibrantColor(sm?.[1] ?? "bhagavad_gita"), 0.65);
    },
    [isDark],
  );

  return (
    <div
      ref={containerRef}
      className="w-full h-full min-h-[420px] rounded-xl overflow-hidden border border-zinc-200 dark:border-[#333] bg-gradient-to-br from-indigo-50/80 via-white to-fuchsia-50/60 dark:from-[#0c0618] dark:via-[#0A0A0A] dark:to-[#031418]"
    >
      <ForceGraph2D
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        ref={fgRef as any}
        width={dimensions.width}
        height={dimensions.height}
        graphData={prepared}
        nodeLabel={(node) => {
          const n = node as GraphNode;
          if (n.type === "verse" && n.transliteration) {
            return `${n.label}\n${n.transliteration.slice(0, 80)}`;
          }
          return n.label;
        }}
        nodeVal={(node) => nodeSize(node as GraphNode)}
        nodeColor={(node) => getNodeColor(node as GraphNode)}
        nodeCanvasObjectMode={(node) => {
          const n = node as GraphNode;
          return n.type === "chapter" || n.type === "concept" ? "replace" : undefined;
        }}
        nodeCanvasObject={(node, ctx, globalScale) => {
          const n = node as GraphNode;
          if (n.type !== "chapter" && n.type !== "concept") return;

          const x = n.x ?? 0;
          const y = n.y ?? 0;
          const size = nodeSize(n);
          const color = getNodeColor(n);

          ctx.beginPath();
          ctx.arc(x, y, size * 2.2, 0, 2 * Math.PI);
          ctx.fillStyle = withAlpha(color, isDark ? 0.28 : 0.22);
          ctx.fill();

          ctx.beginPath();
          ctx.arc(x, y, size, 0, 2 * Math.PI);
          const grad = ctx.createRadialGradient(x, y, 0, x, y, size);
          grad.addColorStop(0, "#ffffff");
          grad.addColorStop(0.35, color);
          grad.addColorStop(1, withAlpha(color, 1));
          ctx.fillStyle = grad;
          ctx.fill();

          ctx.strokeStyle = withAlpha("#ffffff", isDark ? 0.55 : 0.85);
          ctx.lineWidth = 1.8 / globalScale;
          ctx.stroke();

          if (globalScale < 1.2 && n.type === "chapter") return;
          if (globalScale < 0.85 && n.type === "concept") return;

          const fontSize = n.type === "concept" ? 11 : 9;
          ctx.font = `600 ${fontSize}px Inter, system-ui, sans-serif`;
          ctx.textAlign = "center";
          ctx.textBaseline = "top";
          ctx.fillStyle = isDark ? "rgba(255,255,255,0.95)" : "rgba(15,23,42,0.92)";
          ctx.fillText(n.label.split(" — ")[0]!, x, y + size + 3);
        }}
        linkColor={(link) => resolveLinkColor(link as GitaGraphLink)}
        linkWidth={(link) => {
          const rel = (link as GitaGraphLink).relation;
          if (rel === "follows") return 2;
          if (rel === "relates" || rel === "concept_link") return 1.2;
          return 0.6;
        }}
        linkDirectionalParticles={0}
        d3VelocityDecay={0.35}
        warmupTicks={120}
        cooldownTicks={80}
        onNodeClick={handleNodeClick}
        onBackgroundClick={() => onNodeSelect(null)}
        onEngineStop={() => {
          /* layout settled */
        }}
        onNodeDragEnd={(node) => {
          const n = node as GraphNode;
          if (n.type === "chapter") {
            n.fx = n.x;
            n.fy = n.y;
          }
        }}
      />
    </div>
  );
});