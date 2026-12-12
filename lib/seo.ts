import type { Metadata } from "next";

export const SITE_URL = "https://gita.rohituno.com";
export const SITE_NAME = "Bhagavad Gita";
export const DEFAULT_TITLE = "Bhagavad Gita - Precision in Wisdom";
export const DEFAULT_DESCRIPTION =
  "Experience the profound teachings of the Bhagavad Gita — read all 18 chapters and 700 verses with translations, word meanings, commentary, audio recitation and bookmarks.";

/** Resolve a site-relative path against the production origin. */
export function absoluteUrl(path: string = "/"): string {
  return new URL(path, SITE_URL).toString();
}

type PageMetadataOptions = {
  title: string;
  description: string;
  /** Site-relative path, e.g. `/chapters/2` */
  path: string;
  type?: "website" | "article";
  /** Set to false for pages that should not be indexed (search, personal views). */
  index?: boolean;
};

/**
 * Builds a complete `Metadata` object (canonical, Open Graph and Twitter
 * tags) for an inner page. The `opengraph-image` file convention in the
 * matching segment still supplies the `og:image` tag.
 */
export function buildMetadata({
  title,
  description,
  path,
  type = "website",
  index = true,
}: PageMetadataOptions): Metadata {
  const url = absoluteUrl(path);

  return {
    title,
    description,
    alternates: { canonical: url },
    ...(index ? {} : { robots: { index: false, follow: false } }),
    openGraph: {
      title,
      description,
      url,
      siteName: SITE_NAME,
      type,
      locale: "en_US",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

/** Collapses whitespace and trims to `max` chars on a word boundary. */
export function summarize(text: string, max = 300): string {
  const normalized = text.replace(/\s+/g, " ").trim();
  if (normalized.length <= max) return normalized;

  const cut = normalized.slice(0, max);
  const boundary = cut.lastIndexOf(" ");
  return `${boundary > max * 0.6 ? cut.slice(0, boundary) : cut}`.trimEnd() + "…";
}

/** Serializes structured data safely for a `<script type="application/ld+json">` tag. */
export function jsonLd(data: Record<string, unknown>): { __html: string } {
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}

export const siteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: SITE_NAME,
  alternateName: "Precision in Wisdom",
  url: absoluteUrl(),
  inLanguage: "en",
  description: DEFAULT_DESCRIPTION,
  potentialAction: {
    "@type": "SearchAction",
    target: {
      "@type": "EntryPoint",
      urlTemplate: `${absoluteUrl("/search")}?q={search_term_string}`,
    },
    "query-input": "required name=search_term_string",
  },
};
