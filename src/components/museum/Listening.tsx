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
    <main id="main-content" tabIndex={-1} className="prose-page">
      <span className="eyebrow">{page.eyebrow}</span>
      <h1 style={{ fontSize: "clamp(2.8rem,7vw,5rem)", margin: "1rem 0" }}>{page.title}</h1>
      <p>{page.intro}</p>
      <div className="source-list">
        {items.map((item) => (
          <a key={item.id} href={item.url} target="_blank" rel="noreferrer">
            <strong>{item.title}</strong>
            {item.summary}
            <br />
            <small>
              {item.kind === "video" ? ui.listening.video : ui.listening.audio} · {item.year} ·{" "}
              {item.holder} · {item.place} · {item.rights}
            </small>
            <br />
            <small>{item.note}</small>
          </a>
        ))}
      </div>
      <p className="research-note">{page.note}</p>
    </main>
  );
}
