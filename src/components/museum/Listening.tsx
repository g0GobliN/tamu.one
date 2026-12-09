import { listeningClosing, listeningPage, listeningRecordings } from "@/data/listening";
import { useLocale } from "@/i18n";
import { MediaFigure } from "./MediaFigure";

/**
 * The listening room. Each entry is a player for a file this site holds, with
 * its credit under it, so a reader hears the speech or the song here rather
 * than on the site of the archive that keeps the original.
 */
export function Listening() {
  const locale = useLocale();
  const page = listeningPage(locale);

  return (
    <main id="main-content" tabIndex={-1} className="prose-page listening-room">
      <span className="eyebrow">{page.eyebrow}</span>
      <h1 style={{ fontSize: "clamp(2.8rem,7vw,5rem)", margin: "1rem 0" }}>{page.title}</h1>
      <p>{page.intro}</p>
      {listeningRecordings.map((id) => (
        <MediaFigure key={id} id={id} />
      ))}
      <p className="research-note">
        {page.closing}{" "}
        <a href={listeningClosing.url} target="_blank" rel="noreferrer">
          {page.closingLabel}
        </a>
      </p>
    </main>
  );
}
