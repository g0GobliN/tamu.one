import { Search, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { getArticles } from "@/i18n/content";
import { useLocale, useUi } from "@/i18n";
import { articleMatches, matchedSection } from "@/lib/article-search";
import { ArticleCard } from "./ArticleCard";

/**
 * One search box for the whole library. It reads every article in the page's
 * language, not just the shelf the reader arrived from, and each result keeps
 * the section anchor so the article opens on the passage that matched.
 */
export function SearchPage() {
  const ui = useUi();
  const locale = useLocale();
  const list = getArticles(locale);
  const [query, setQuery] = useState("");
  const needle = query.trim().toLocaleLowerCase(locale);
  const results = needle ? list.filter((article) => articleMatches(article, needle, locale)) : [];

  return (
    <main id="main-content" tabIndex={-1} className="library-page search-page">
      <section className="page-heading">
        <span className="eyebrow">{ui.search.eyebrow}</span>
        <h1>{ui.search.title}</h1>
        <p>{ui.search.intro}</p>
      </section>
      <section className="library-content">
        <div className="search-row">
          <div className="search-input">
            <Search size={20} />
            <input
              aria-label={ui.library.searchLabel}
              placeholder={ui.library.searchPlaceholder}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            {query && (
              <Button
                size="icon"
                variant="ghost"
                aria-label={ui.library.clearSearch}
                onClick={() => setQuery("")}
              >
                <X size={17} />
              </Button>
            )}
          </div>
        </div>
        {!needle ? (
          <p className="search-prompt">{ui.search.prompt}</p>
        ) : results.length ? (
          <>
            <div className="results-heading">
              <span>
                {results.length}{" "}
                {results.length === 1 ? ui.library.resultOne : ui.library.resultMany}
                <small> {ui.library.sourced}</small>
              </span>
            </div>
            <div className="article-grid">
              {results.map((article) => {
                const anchor = matchedSection(article, needle, locale);
                const section = anchor === undefined ? undefined : article.sections[anchor];
                return (
                  <ArticleCard
                    key={article.slug}
                    article={article}
                    match={section ? `${ui.library.foundIn}: ${section.title}` : undefined}
                    matchAnchor={anchor}
                  />
                );
              })}
            </div>
          </>
        ) : (
          <div className="empty-state">
            <Search size={32} />
            <h2>{ui.library.emptyTitle}</h2>
            <p>{ui.library.emptyText}</p>
            <Button variant="outline" onClick={() => setQuery("")}>
              {ui.library.clearSearch}
            </Button>
          </div>
        )}
      </section>
    </main>
  );
}
