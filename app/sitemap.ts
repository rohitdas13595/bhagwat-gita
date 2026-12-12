import type { MetadataRoute } from "next";
import chaptersData from "@/data/chapters.json";
import versesData from "@/data/verse.json";
import { absoluteUrl } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: absoluteUrl("/"),
      lastModified,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: absoluteUrl("/chapters"),
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
  ];

  const chapterRoutes: MetadataRoute.Sitemap = chaptersData.map((chapter) => ({
    url: absoluteUrl(`/chapters/${chapter.chapter_number}`),
    lastModified,
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  const seen = new Set<string>();
  const verseRoutes: MetadataRoute.Sitemap = [];

  for (const verse of versesData) {
    const url = absoluteUrl(
      `/chapters/${verse.chapter_number}/verse/${verse.verse_number}`,
    );
    if (seen.has(url)) continue;
    seen.add(url);
    verseRoutes.push({
      url,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    });
  }

  return [...staticRoutes, ...chapterRoutes, ...verseRoutes];
}
