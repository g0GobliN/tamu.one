import { ArrowUpRight } from "lucide-react";

import { listeningItems, listeningPage, localizeListening } from "@/data/listening";
import { useLocale, useUi } from "@/i18n";

/**
 * The listening room: recordings of Tamu Kyi speech and Gurung song that belong to
 * other archives. Nothing is copied here — each entry opens on the holding archive's
 * page, with its rights line, so the catalogue can grow without borrowing files.
 */
export function Listening() {
  const locale = useLocale();
  const ui = useUi();
  const page = listeningPage(locale);
  const items = listeningItems.map((item) => localizeListening(item, locale));

  return (
    <main id="main-content" tabIndex={-1} className="library-page">
      <section className="page-heading">
        <span className="eyebrow">{page.eyebrow}</span>
        <h1>{page.title}</h1>
        <p>{page.intro}</p>
      </section>
      <section className="library-content">
        <ol className="recent-list">
          {items.map((item) => (
            <li key={item.id}>
              <a className="recent-item" href={item.url} target="_blank" rel="noreferrer">
                <span className="recent-copy">
                  <span className="eyebrow">
                    {item.kind === "video" ? ui.listening.video : ui.listening.audio} · {item.year}
                  </span>
                  <h2>{item.title}</h2>
                  <p>{item.summary}</p>
                  <p>
                    <small>
                      {item.holder} · {item.place} · {item.rights}
                    </small>
                  </p>
                  <p>{item.note}</p>
                </span>
                <ArrowUpRight size={18} aria-hidden="true" />
              </a>
            </li>
          ))}
        </ol>
        <p className="research-note">{page.note}</p>
      </section>
    </main>
  );
}
