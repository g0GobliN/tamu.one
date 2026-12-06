import type { LocalizedArticle } from "@/i18n/content";
import { foldText } from "./search-normalize";

/**
 * What one article can be found by: its heading, summary, place, period and
 * every sentence of its sections. The library and the search page both read
 * the same index, so a query returns the same articles in both places.
 *
 * The index is folded once per article and language and kept, because the
 * palette re-runs the search on every keystroke and normalising 92 chapters
 * each time would be felt on a phone.
 */
const index = new Map<string, string>();

function haystack(article: LocalizedArticle, locale: string) {
  const key = `${locale}:${article.slug}`;
  const cached = index.get(key);
  if (cached !== undefined) return cached;
  const value = foldText(
    [
      article.title,
      article.summary,
      article.region,
      article.period,
      article.category,
      ...article.sections.map((section) => `${section.title} ${section.text}`),
    ].join(" "),
  );
  index.set(key, value);
  return value;
}

export function articleMatches(article: LocalizedArticle, needle: string, locale: string) {
  const query = foldText(needle);
  if (!query) return false;
  return haystack(article, locale).includes(query);
}

/** The first section whose heading or prose matched, so a result can open there. */
export function matchedSection(article: LocalizedArticle, needle: string, locale: string) {
  const query = foldText(needle);
  if (!query) return undefined;
  const position = article.sections.findIndex((section) =>
    foldText(`${section.title} ${section.text}`).includes(query),
  );
  return position < 0 ? undefined : position;
}
