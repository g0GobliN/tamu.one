import { useState } from "react";
import { ArrowRight, Search, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getArticles } from "@/i18n/content";
import { bookSlugs } from "@/data/book";
import { getMedia } from "@/data/media";
import { useLocale, useUi } from "@/i18n";
import { localizeMedia } from "@/i18n/media-ne";
import { articleMatches, matchedSection } from "@/lib/article-search";
import { ArticleCard } from "./ArticleCard";
import { AppLink } from "./AppLink";

export function Library({ variant = "library" }: { variant?: "library" | "archive" }) {
  const ui = useUi();
  const locale = useLocale();
  const list = getArticles(locale);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [filters, setFilters] = useState(false);
  const [region, setRegion] = useState("All");
  const [evidence, setEvidence] = useState("All");
  const [sort, setSort] = useState("collection");

  const categories = Object.keys(ui.labels.categories);
  const needle = query.trim().toLocaleLowerCase(locale);
  const found = list.filter((a) => {
    if (category !== "All" && a.rawCategory !== category) return false;
    if (region !== "All" && a.region !== region) return false;
    if (evidence !== "All" && a.rawEvidence !== evidence) return false;
    if (!needle) return true;
    return articleMatches(a, needle, locale);
  });
  const results =
    sort === "title" ? [...found].sort((a, b) => a.title.localeCompare(b.title, locale)) : found;

  const title = variant === "archive" ? ui.library.archiveTitle : ui.library.title;
  const intro = variant === "archive" ? ui.library.archiveIntro : ui.library.intro;
  const headingPhoto = localizeMedia(getMedia("brass"), locale);

  /** The section a search matched, so a result can send the reader straight there. */
  const matchFor = (article: (typeof list)[number]) => {
    if (!needle) return undefined;
    const anchor = matchedSection(article, needle, locale);
    const section = anchor === undefined ? undefined : article.sections[anchor];
    return section ? { label: `${ui.library.foundIn}: ${section.title}`, anchor } : undefined;
  };
  const startChapters = bookSlugs
    .slice(0, 5)
    .flatMap((slug) => list.filter((article) => article.slug === slug).slice(0, 1));
  const readingQuietly = !needle && category === "All" && region === "All" && evidence === "All";
  const openingChapter = startChapters[0];

  return (
    <main id="main-content" tabIndex={-1} className="library-page">
      <section className="page-heading heading-split">
        <div>
          <span className="eyebrow">{ui.library.eyebrow}</span>
          <h1>{title}</h1>
          <p>{intro}</p>
        </div>
        <figure className="heading-figure">
          <img src={headingPhoto.url} alt={headingPhoto.title} width={1280} height={853} />
          <figcaption>
            {headingPhoto.title} · {headingPhoto.creator} · {headingPhoto.license}
          </figcaption>
        </figure>
      </section>
      <section className="library-content">
        {variant === "library" && readingQuietly && startChapters.length > 0 && (
          <section className="start-reading">
            <div className="start-reading-copy">
              <span className="eyebrow">{ui.library.startEyebrow}</span>
              <h2>{ui.library.startTitle}</h2>
              <p>{ui.library.startIntro}</p>
              {openingChapter && (
                <AppLink
                  to="/library/$slug"
                  params={{ slug: openingChapter.slug }}
                  className="start-reading-cta"
                >
                  {ui.library.startCta} <ArrowRight size={17} />
                </AppLink>
              )}
            </div>
            <ol className="start-reading-list">
              {startChapters.map((chapter, index) => (
                <li key={chapter.slug}>
                  <AppLink to="/library/$slug" params={{ slug: chapter.slug }}>
                    <span>{String(index + 1).padStart(2, "0")}</span>
                    <div>
                      <strong>{chapter.title}</strong>
                      <small>{chapter.summary}</small>
                    </div>
                  </AppLink>
                </li>
              ))}
            </ol>
          </section>
        )}
        <div className="search-row">
          <div className="search-input">
            <Search size={20} />
            <input
              aria-label={ui.library.searchLabel}
              placeholder={ui.library.searchPlaceholder}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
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
          <Button variant="outline" onClick={() => setFilters(!filters)}>
            <SlidersHorizontal size={17} /> {ui.library.filters}
          </Button>
        </div>
        <div className="category-tabs" aria-label={ui.library.categoriesLabel}>
          {["All", ...categories].map((c) => (
            <Button
              key={c}
              variant="ghost"
              className={category === c ? "selected" : ""}
              onClick={() => setCategory(c)}
            >
              {c === "All"
                ? ui.library.allSubjects
                : ui.labels.categories[c as keyof typeof ui.labels.categories]}
            </Button>
          ))}
        </div>
        {filters && (
          <div className="filter-panel">
            <label>
              {ui.library.region}
              <select value={region} onChange={(e) => setRegion(e.target.value)}>
                <option value="All">{ui.library.all}</option>
                {[...new Set(list.map((a) => a.region))].map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </select>
            </label>
            <label>
              {ui.library.evidence}
              <select value={evidence} onChange={(e) => setEvidence(e.target.value)}>
                <option value="All">{ui.library.all}</option>
                {[...new Set(list.map((a) => a.rawEvidence))].map((r) => (
                  <option key={r} value={r}>
                    {ui.labels.evidence[r]}
                  </option>
                ))}
              </select>
            </label>
            <Button
              variant="ghost"
              onClick={() => {
                setRegion("All");
                setEvidence("All");
                setQuery("");
                setCategory("All");
              }}
            >
              {ui.library.reset}
            </Button>
          </div>
        )}
        <div className="results-heading">
          <span>
            {results.length} {results.length === 1 ? ui.library.resultOne : ui.library.resultMany}
            <small> {ui.library.sourced}</small>
          </span>
          <label>
            {ui.library.sortBy}{" "}
            <select
              aria-label={ui.library.sortLabel}
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              <option value="collection">{ui.library.collectionOrder}</option>
              <option value="title">{ui.library.titleAZ}</option>
            </select>
          </label>
        </div>
        {results.length ? (
          <div className="article-grid">
            {results.map((a) => {
              const match = matchFor(a);
              return (
                <ArticleCard
                  key={a.slug}
                  article={a}
                  match={match?.label}
                  matchAnchor={match?.anchor}
                />
              );
            })}
          </div>
        ) : (
          <div className="empty-state">
            <Search size={32} />
            <h2>{ui.library.emptyTitle}</h2>
            <p>{ui.library.emptyText}</p>
            <Button
              variant="outline"
              onClick={() => {
                setQuery("");
                setCategory("All");
                setRegion("All");
                setEvidence("All");
              }}
            >
              {ui.library.clearAll}
            </Button>
          </div>
        )}
        <p className="research-note">{ui.library.note}</p>
      </section>
    </main>
  );
}
