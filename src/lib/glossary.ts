import entries from "../../content/glossary.json";
import { getArticleBySlug } from "@/i18n/content";
import { defaultLocale, type Locale } from "@/i18n/locales";

/** One hand-written glossary entry, as stored in `content/glossary.json`. */
export interface GlossaryEntry {
  id: string;
  term: string;
  termNe: string;
  definitionEn: string;
  definitionNe: string;
  /** Slug of the article that treats the term in full. */
  article: string;
  /** Position of that article's section, so the link opens at the passage. */
  section: number;
}

/**
 * A glossary entry in the reader's language, with the chapter it cites already
 * resolved. An entry whose article or section has moved is dropped rather than
 * rendered as a dead link.
 */
export interface LocalizedGlossaryEntry {
  id: string;
  term: string;
  /** The same term in the other script, shown beside it. */
  otherTerm: string;
  definition: string;
  /** Slug of the chapter, for the link back to the passage. */
  article: string;
  articleTitle: string;
  sectionTitle: string;
  section: number;
}

export const glossaryEntries = entries as GlossaryEntry[];

export function getGlossary(locale: Locale): LocalizedGlossaryEntry[] {
  const english = locale === defaultLocale;
  return glossaryEntries
    .flatMap((entry) => {
      const article = getArticleBySlug(entry.article, locale);
      const section = article?.sections[entry.section];
      if (!article || !section) return [];
      return [
        {
          id: entry.id,
          term: english ? entry.term : entry.termNe,
          otherTerm: english ? entry.termNe : entry.term,
          definition: english ? entry.definitionEn : entry.definitionNe,
          article: entry.article,
          articleTitle: article.title,
          sectionTitle: section.title,
          section: entry.section,
        },
      ];
    })
    .sort((a, b) => a.term.localeCompare(b.term, locale));
}
