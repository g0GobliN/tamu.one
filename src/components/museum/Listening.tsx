import { listeningArchive, listeningPage, listeningRecordings } from "@/data/listening";
import { useLocale, useUi } from "@/i18n";
import { MediaFigure } from "./MediaFigure";

/**
 * The listening room. Each entry is a player for a file this site holds, with
 * its credit under it, so a reader hears the speech or the song here rather
 * than on the site of the archive that keeps the original. The 1917 discs are
 * the exception, and they are set apart below as a list: the archive that holds
 * them does not publish the sound, so the room gives every disc its speaker,
 * place and running time and a link to the catalogue record.
 */
export function Listening() {
  const locale = useLocale();
  const ui = useUi();
  const page = listeningPage(locale);
  const archive = listeningArchive(locale);

  return (
    <main id="main-content" tabIndex={-1} className="prose-page listening-room">
      <span className="eyebrow">{page.eyebrow}</span>
      <h1 style={{ fontSize: "clamp(2.8rem,7vw,5rem)", margin: "1rem 0" }}>{page.title}</h1>
      <p>{page.intro}</p>
      {listeningRecordings.map((id) => (
        <MediaFigure key={id} id={id} />
      ))}
      <section className="archive-room" aria-labelledby="archive-title">
        <h2 id="archive-title">{archive.text.title}</h2>
        <p>{archive.text.intro}</p>
        <p className="archive-note">{archive.text.note}</p>
        <ul className="archive-list">
          {archive.items.map((item) => (
            <li key={item.disc}>
              <span className="archive-disc">{item.disc}</span>
              <span className="archive-label">{item.label}</span>
              <span className="archive-credit">
                {item.speaker} · {item.origin}
              </span>
              <span className="archive-duration">{item.duration}</span>
              <a href={item.url} target="_blank" rel="noreferrer" className="text-link">
                {ui.media.source}
              </a>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
