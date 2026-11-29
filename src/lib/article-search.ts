import type { LocalizedArticle } from "@/i18n/content";

/**
 * What one article can be found by: its heading, summary, place, period and
 * every sentence of its sections. The library and the search page both read
 * the same index, so a query returns the same articles in both places.
 */
function haystack(article: LocalizedArticle) {
  return [
    article.title,
    article.summary,
    article.region,
    article.period,
    ...article.sections.map((section) => `${section.title} ${section.text}`),
  ]
    .join(" ")
    .toLocaleLowerCase();
}

export function articleMatches(article: LocalizedArticle, needle: string, locale: string) {
  return haystack(article).toLocaleLowerCase(locale).includes(needle);
}

/** The first section whose heading or prose matched, so a result can open there. */
export function matchedSection(article: LocalizedArticle, needle: string, locale: string) {
  const index = article.sections.findIndex((section) =>
    `${section.title} ${section.text}`.toLocaleLowerCase(locale).includes(needle),
  );
  return index < 0 ? undefined : index;
}
