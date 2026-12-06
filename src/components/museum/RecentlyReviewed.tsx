import { ArrowUpRight, Rss } from "lucide-react";
import { getArticles } from "@/i18n/content";
import { useLocale, useUi } from "@/i18n";
import { AppLink } from "./AppLink";

/**
 * The library ordered by the date each chapter was last checked against its
 * sources, so a reader who has been here before can see what changed without
 * hunting through six shelves.
 */
export function RecentlyReviewed() {
  const ui = useUi();
  const locale = useLocale();
  const chapters = getArticles(locale)
    .map((article) => {
      const at = Date.parse(article.reviewed);
      return { article, at: Number.isNaN(at) ? 0 : at };
    })
    .sort((a, b) => b.at - a.at);

  return (
    <main id="main-content" tabIndex={-1} className="library-page recently-page">
      <section className="page-heading">
        <span className="eyebrow">{ui.recent.eyebrow}</span>
        <h1>{ui.recent.title}</h1>
        <p>{ui.recent.intro}</p>
      </section>
      <section className="library-content">
        {chapters.length > 0 ? (
          <ol className="recent-list">
            {chapters.map(({ article, at }) => (
              <li key={article.slug}>
                <AppLink
                  to="/library/$slug"
                  params={{ slug: article.slug }}
                  className="recent-item"
                >
                  <time dateTime={at ? new Date(at).toISOString().slice(0, 10) : undefined}>
                    {article.reviewed}
                  </time>
                  <span className="recent-copy">
                    <span className="eyebrow">
                      {article.category} · {article.region}
                    </span>
                    <h2>{article.title}</h2>
                    <p>{article.summary}</p>
                  </span>
                  <ArrowUpRight size={18} aria-hidden="true" />
                </AppLink>
              </li>
            ))}
          </ol>
        ) : (
          <p className="search-prompt">{ui.recent.empty}</p>
        )}
        <p className="research-note">{ui.recent.note}</p>
        <a className="text-link recent-feed" href="/feed.xml">
          <Rss size={16} aria-hidden="true" /> {ui.recent.feed}
        </a>
      </section>
    </main>
  );
}
