import { ArrowUpRight, BookmarkX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getArticleBySlug } from "@/i18n/content";
import { useLocale, useUi } from "@/i18n";
import { useReadingList } from "@/hooks/use-reading-list";
import { AppLink } from "./AppLink";

/**
 * The reader's saved chapters, newest first. Every entry is resolved through
 * the library, so a saved chapter that has since been re-slugged disappears
 * rather than becoming a dead link.
 */
export function ReadingList() {
  const ui = useUi();
  const locale = useLocale();
  const { items, remove } = useReadingList();
  const chapters = items.flatMap((item) => {
    const article = getArticleBySlug(item.slug, locale);
    return article ? [{ article, savedAt: item.at }] : [];
  });

  return (
    <main className="library-page reading-list-page">
      <section className="page-heading">
        <span className="eyebrow">{ui.readingList.eyebrow}</span>
        <h1>{ui.readingList.title}</h1>
        <p>{ui.readingList.intro}</p>
      </section>
      <section className="library-content">
        {chapters.length > 0 ? (
          <>
            <ol className="saved-list">
              {chapters.map(({ article, savedAt }) => (
                <li key={article.slug}>
                  <div className="saved-item">
                    <AppLink
                      to="/library/$slug"
                      params={{ slug: article.slug }}
                      className="saved-main"
                    >
                      <span className="eyebrow">
                        {article.category} · {article.region}
                      </span>
                      <h2>{article.title}</h2>
                      <p>{article.summary}</p>
                      {savedAt > 0 && (
                        <time dateTime={new Date(savedAt).toISOString().slice(0, 10)}>
                          {ui.readingList.savedOn} {new Date(savedAt).toLocaleDateString(locale)}
                        </time>
                      )}
                    </AppLink>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="saved-remove"
                      aria-label={`${ui.readingList.remove}: ${article.title}`}
                      onClick={() => remove(article.slug)}
                    >
                      <BookmarkX size={16} />
                      {ui.readingList.remove}
                    </Button>
                    <ArrowUpRight className="saved-arrow" size={17} aria-hidden="true" />
                  </div>
                </li>
              ))}
            </ol>
            <p className="research-note">{ui.readingList.note}</p>
          </>
        ) : (
          <div className="empty-state">
            <BookmarkX size={32} />
            <h2>{ui.readingList.empty}</h2>
            <p>{ui.readingList.emptyText}</p>
            <Button variant="outline" asChild>
              <AppLink to="/library">{ui.readingList.emptyCta}</AppLink>
            </Button>
          </div>
        )}
      </section>
    </main>
  );
}
