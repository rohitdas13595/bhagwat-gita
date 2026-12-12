import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Personal, stateful or utility routes — no value for crawlers.
      disallow: ["/bookmarks", "/history", "/settings", "/memory-graph"],
    },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
