import { useNavigate } from "@tanstack/react-router";
import { Search, X } from "lucide-react";
import { useEffect, useMemo, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { getArticles, type LocalizedArticle } from "@/i18n/content";
import { pathFor, useLocale, useUi } from "@/i18n";
import { articleMatches, matchedSection } from "@/lib/article-search";
import { AppLink } from "./AppLink";

/**
 * A keyboard-first way into the library.
 *
 * The search page asks the reader to navigate there first; this opens over
 * whatever they are reading, searches every chapter in the page's language and
 * jumps to the passage that matched. The full search page stays one click away
 * at the foot of the palette, so the two never disagree about what exists.
 */
export function SearchPalette() {
  const ui = useUi();
  const locale = useLocale();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [shortcut, setShortcut] = useState("Ctrl K");

  const articles = useMemo(() => getArticles(locale), [locale]);
  const needle = query.trim().toLocaleLowerCase(locale);
  const results = useMemo(
    () =>
      needle
        ? articles.filter((article) => articleMatches(article, needle, locale)).slice(0, 8)
        : [],
    [articles, needle, locale],
  );

  // Cmd+K on a Mac, Ctrl+K everywhere else. Set after mount so the server and
  // the first client render agree on the label.
  useEffect(() => {
    if (/Mac|iPhone|iPad/i.test(navigator.userAgent)) setShortcut("⌘K");
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== "k") return;
      event.preventDefault();
      setOpen((value) => !value);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    setActive(0);
  }, [needle]);

  /** Open a result at the section the query matched, not at the top of the page. */
  const openArticle = (article: LocalizedArticle) => {
    const section = needle ? matchedSection(article, needle, locale) : undefined;
    setOpen(false);
    void navigate({
      to: pathFor(locale, "/library/$slug") as never,
      params: { slug: article.slug } as never,
      ...(section === undefined ? {} : { hash: `section-${section}` }),
    });
  };

  const onInputKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((index) => Math.min(results.length - 1, index + 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((index) => Math.max(0, index - 1));
    } else if (event.key === "Enter") {
      const result = results[active];
      if (!result) return;
      event.preventDefault();
      openArticle(result);
    }
  };

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        className="palette-trigger"
        onClick={() => setOpen(true)}
        aria-label={ui.palette.open}
        aria-keyshortcuts="Control+K Meta+K"
      >
        <Search size={18} />
        <kbd className="palette-key" aria-hidden="true">
          {shortcut}
        </kbd>
      </Button>
      <Dialog
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) {
            setQuery("");
            setActive(0);
          }
        }}
      >
        <DialogContent className="palette-dialog" aria-describedby={undefined}>
          <DialogTitle className="sr-only">{ui.palette.title}</DialogTitle>
          <div className="palette-search">
            <Search size={18} aria-hidden="true" />
            <input
              autoFocus
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={onInputKeyDown}
              placeholder={ui.palette.placeholder}
              aria-label={ui.palette.title}
              aria-controls="palette-results"
              aria-autocomplete="list"
            />
            {query && (
              <button
                type="button"
                className="palette-clear"
                onClick={() => setQuery("")}
                aria-label={ui.library.clearSearch}
              >
                <X size={16} />
              </button>
            )}
          </div>
          {results.length > 0 ? (
            <ul className="palette-results" id="palette-results" role="listbox">
              {results.map((article, index) => {
                const section = matchedSection(article, needle, locale);
                return (
                  <li key={article.slug} role="option" aria-selected={index === active}>
                    <button
                      type="button"
                      className={`palette-result ${index === active ? "active" : ""}`}
                      onMouseEnter={() => setActive(index)}
                      onClick={() => openArticle(article)}
                    >
                      <span className="palette-result-title">
                        {article.title}
                        <span className="palette-result-meta">
                          {article.category} · {article.region}
                        </span>
                      </span>
                      {section !== undefined && (
                        <span className="palette-result-match">
                          {ui.library.foundIn}: {article.sections[section]?.title}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="palette-empty" role="status">
              {needle ? (
                <>
                  <strong>{ui.palette.emptyTitle}</strong>
                  <p>{ui.palette.emptyText}</p>
                </>
              ) : (
                <p>{ui.palette.hint}</p>
              )}
            </div>
          )}
          <div className="palette-foot">
            <AppLink to="/search" onClick={() => setOpen(false)}>
              {ui.palette.fullSearch}
            </AppLink>
            {results.length > 0 && (
              <span>
                {results.length} {ui.palette.resultCount}
              </span>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
