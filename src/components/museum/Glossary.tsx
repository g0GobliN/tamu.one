import { useState } from "react";
import { ArrowRight, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocale, useUi } from "@/i18n";
import { getGlossary } from "@/lib/glossary";
import { AppLink } from "./AppLink";

/** Every term the archive uses, defined in a sentence and linked to its chapter. */
export function Glossary() {
  const ui = useUi();
  const locale = useLocale();
  const [query, setQuery] = useState("");
  const needle = query.trim().toLocaleLowerCase(locale);
  const all = getGlossary(locale);
  const entries = needle
    ? all.filter((entry) =>
        [entry.term, entry.otherTerm, entry.definition].some((text) =>
          text.toLocaleLowerCase(locale).includes(needle),
        ),
      )
    : all;

  return (
    <main id="main-content" tabIndex={-1} className="library-page">
      <section className="page-heading">
        <span className="eyebrow">{ui.glossary.eyebrow}</span>
        <h1>{ui.glossary.title}</h1>
        <p>{ui.glossary.intro}</p>
      </section>
      <section className="library-content">
        <div className="search-row">
          <div className="search-input">
            <Search size={20} />
            <input
              aria-label={ui.glossary.searchLabel}
              placeholder={ui.glossary.searchPlaceholder}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {query && (
              <Button
                size="icon"
                variant="ghost"
                aria-label={ui.glossary.clear}
                onClick={() => setQuery("")}
              >
                <X size={17} />
              </Button>
            )}
          </div>
        </div>
        <div className="results-heading">
          <span>
            {entries.length} {entries.length === 1 ? ui.glossary.entryOne : ui.glossary.entryMany}
          </span>
        </div>
        {entries.length ? (
          <dl className="glossary-list">
            {entries.map((entry) => (
              <div className="glossary-entry" key={entry.id} id={entry.id}>
                <dt>
                  <span className="glossary-term">{entry.term}</span>
                  <span className="glossary-alt">
                    {ui.glossary.otherScript}: {entry.otherTerm}
                  </span>
                </dt>
                <dd>
                  <p>{entry.definition}</p>
                  <AppLink
                    to="/library/$slug"
                    params={{ slug: entry.article }}
                    hash={`section-${entry.section}`}
                    className="glossary-link"
                  >
                    {ui.glossary.readIn} <strong>{entry.articleTitle}</strong>
                    <ArrowRight size={15} />
                  </AppLink>
                </dd>
              </div>
            ))}
          </dl>
        ) : (
          <div className="empty-state">
            <Search size={32} />
            <h2>{ui.glossary.emptyTitle}</h2>
            <p>{ui.glossary.emptyText}</p>
            <Button variant="outline" onClick={() => setQuery("")}>
              {ui.glossary.clear}
            </Button>
          </div>
        )}
        <p className="research-note">{ui.glossary.note}</p>
      </section>
    </main>
  );
}
