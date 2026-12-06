import { ArrowUpRight, Camera, ExternalLink, Headphones, Video } from "lucide-react";
import { media } from "@/data/media";
import { localizeRecording, recordings } from "@/data/recordings";
import { useLocale, useUi } from "@/i18n";
import { localizeMedia } from "@/i18n/media-ne";
import { AppLink } from "./AppLink";

export function Credits() {
  const ui = useUi();
  const locale = useLocale();
  const photos = media.map((item) => localizeMedia(item, locale));
  const clips = recordings.map((item) => localizeRecording(item, locale));
  return (
    <main id="main-content" tabIndex={-1} className="credits-page">
      <header className="credits-hero">
        <span className="eyebrow">
          <span aria-hidden="true" /> {ui.credits.eyebrow}
        </span>
        <h1>{ui.credits.title}</h1>
        <p className="credits-lede">
          {media.length} {ui.credits.lede}
        </p>
      </header>

      <section className="credits-note">
        <strong>{ui.credits.howTitle}</strong>
        <p>
          <em>CC BY</em> {ui.credits.howA} <em>CC BY-SA</em> {ui.credits.howB} {ui.credits.howRest}{" "}
          <AppLink to="/terms" className="text-link">
            {ui.credits.terms} <ArrowUpRight size={14} />
          </AppLink>
        </p>
      </section>

      <ul className="credit-grid">
        {photos.map((photo) => (
          <li key={photo.id} className="credit-card">
            <img src={photo.url} alt={photo.title} loading="lazy" width={1600} height={1067} />
            <div className="credit-body">
              <h2>{photo.title}</h2>
              <p className="credit-creator">
                <Camera size={14} aria-hidden="true" /> {photo.creator}
              </p>
              <div className="credit-meta">
                <a
                  href={photo.licenseUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="credit-license"
                >
                  {photo.license}
                </a>
                <span aria-hidden="true">·</span>
                <span>{photo.date}</span>
              </div>
              <a
                href={`https://commons.wikimedia.org/wiki/File:${photo.file}`}
                target="_blank"
                rel="noreferrer"
                className="credit-file"
              >
                <ExternalLink size={12} aria-hidden="true" /> {photo.file}
              </a>
            </div>
          </li>
        ))}
      </ul>

      <section className="credits-recordings">
        <div className="section-heading">
          <div>
            <h2>{ui.credits.recordingsTitle}</h2>
          </div>
        </div>
        <p className="credits-recordings-lede">{ui.credits.recordingsLede}</p>
        <ul className="recording-credits">
          {clips.map((clip) => {
            const Icon = clip.kind === "video" ? Video : Headphones;
            return (
              <li key={clip.id}>
                <span className="recording-credits-kind">
                  <Icon size={14} aria-hidden="true" />{" "}
                  {clip.kind === "video" ? ui.media.watch : ui.media.listen} · {clip.duration}
                </span>
                <strong>{clip.title}</strong>
                <span>
                  {clip.performer} · {clip.place} · {clip.date}
                </span>
                <span>
                  © {clip.rightsHolder} ·{" "}
                  <a href={clip.licenceUrl} target="_blank" rel="noreferrer">
                    {clip.licence}
                  </a>{" "}
                  ·{" "}
                  <a href={clip.sourceUrl} target="_blank" rel="noreferrer">
                    {ui.media.source} <ExternalLink size={11} aria-hidden="true" />
                  </a>
                </span>
              </li>
            );
          })}
        </ul>
        <p className="credits-recordings-note">{ui.credits.recordingsNote}</p>
      </section>

      <footer className="credits-foot">
        <p>
          {ui.credits.foot}{" "}
          <AppLink to="/contribute" className="text-link">
            {ui.credits.footCta} <ArrowUpRight size={14} />
          </AppLink>
        </p>
      </footer>
    </main>
  );
}
