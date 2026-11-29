import { defaultLocale, locales, pathFor, type Locale } from "@/i18n/locales";

export const SITE_URL = "https://tamu.one";

/** Absolute URL for a route path, so canonical and og:url are never relative. */
export function absoluteUrl(path: string) {
  return new URL(path, SITE_URL).toString();
}

export function pageHead(
  title: string,
  description: string,
  path: string,
  locale: Locale = defaultLocale,
) {
  const full = `${title} · TAMU`;
  const url = absoluteUrl(pathFor(locale, path));
  return {
    meta: [
      { title: full },
      { name: "description", content: description },
      { property: "og:url", content: url },
      { property: "og:title", content: full },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "TAMU" },
      { property: "og:locale", content: locale === "ne" ? "ne_NP" : "en_GB" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "canonical", href: url },
      ...locales.map((code) => ({
        rel: "alternate",
        hrefLang: code,
        href: absoluteUrl(pathFor(code, path)),
      })),
      { rel: "alternate", hrefLang: "x-default", href: absoluteUrl(pathFor(defaultLocale, path)) },
    ],
  };
}

/**
 * Structured data for an article, so a search engine can tell a sourced chapter
 * from an ordinary post: the work, its language, when it was last reviewed and
 * the sources it cites.
 */
export function articleStructuredData(input: {
  title: string;
  summary: string;
  url: string;
  locale: Locale;
  reviewed: string;
  category: string;
  citations: string[];
}) {
  const date = Date.parse(input.reviewed);
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: input.title,
    description: input.summary,
    url: input.url,
    mainEntityOfPage: input.url,
    inLanguage: input.locale === "ne" ? "ne" : "en",
    ...(Number.isNaN(date) ? {} : { dateModified: new Date(date).toISOString().slice(0, 10) }),
    author: { "@type": "Organization", name: "TAMU", url: SITE_URL },
    publisher: { "@type": "Organization", name: "TAMU", url: SITE_URL },
    isPartOf: { "@type": "WebSite", name: "TAMU", url: SITE_URL },
    about: [{ "@type": "Thing", name: input.category }],
    citation: input.citations.map((name) => ({ "@type": "CreativeWork", name })),
  };
}
