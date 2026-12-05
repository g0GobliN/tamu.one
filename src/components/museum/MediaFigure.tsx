import { Headphones, Video } from "lucide-react";
import { useLocale, useUi } from "@/i18n";
import { getRecording, localizeRecording } from "@/data/recordings";

/** Text from the catalogue goes into markup, so it is escaped first. */
function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * An audio or video recording placed between paragraphs with a
 * `[[media:id]]` marker. Playback is native, from this site and with no
 * third-party embed, so nothing is loaded from another domain when a reader
 * presses play. Every item carries its performers, place, rights holder and
 * licence; an unknown id renders nothing rather than an empty player.
 *
 * The player and its button are written once, on the server, and are not
 * re-rendered on the client: React hydrating a media element reapplies its
 * attributes, which reloads the file and drops whatever the reader had started.
 * The plain script inlined into the document head owns the button instead — it
 * is live before the bundle downloads, so the very first click plays. It starts
 * the recording unmuted at full volume, skips a silent lead-in once, stops on a
 * second click, and keeps the label in step.
 */
export function MediaFigure({ id }: { id: string }) {
  const locale = useLocale();
  const ui = useUi();
  const record = getRecording(id);
  if (!record) return null;
  const item = localizeRecording(record, locale);
  const Icon = item.kind === "video" ? Video : Headphones;
  const lead = item.startAtSeconds ?? 0;
  const playLabel = item.kind === "video" ? ui.media.playVideo : ui.media.playAudio;
  const fileLabel = item.kind === "video" ? ui.media.openVideo : ui.media.openAudio;

  const button = [
    `<button type="button" class="media-toggle" data-media-toggle`,
    ` data-play-label="${escapeHtml(playLabel)}"`,
    ` data-stop-label="${escapeHtml(ui.media.stop)}"`,
    ` data-title="${escapeHtml(item.title)}"`,
    lead > 0 ? ` data-start-at="${lead}"` : "",
    ` aria-label="${escapeHtml(`${playLabel}: ${item.title}`)}"`,
    ` aria-pressed="false">${escapeHtml(playLabel)}</button>`,
    `<a class="media-file-link" href="${escapeHtml(item.src)}" target="_blank" rel="noreferrer"`,
    ` aria-label="${escapeHtml(`${fileLabel}: ${item.title}`)}">${escapeHtml(fileLabel)}</a>`,
  ].join("");

  const player =
    item.kind === "video"
      ? [
          `<video controls preload="metadata" playsinline`,
          item.poster ? ` poster="${escapeHtml(item.poster)}"` : "",
          ` src="${escapeHtml(item.src)}" aria-label="${escapeHtml(item.title)}">`,
          `<a href="${escapeHtml(item.src)}">${escapeHtml(item.title)}</a></video>`,
        ].join("")
      : [
          `<audio controls preload="metadata" src="${escapeHtml(item.src)}"`,
          ` aria-label="${escapeHtml(item.title)}">`,
          `<a href="${escapeHtml(item.src)}">${escapeHtml(item.title)}</a></audio>`,
        ].join("");

  return (
    <figure className="media-figure" id={`media-${item.id}`}>
      <div className="media-controls" dangerouslySetInnerHTML={{ __html: button }} />
      <div className="media-frame" dangerouslySetInnerHTML={{ __html: player }} />
      <figcaption>
        <span className="media-kind">
          <Icon size={14} aria-hidden="true" />{" "}
          {item.kind === "video" ? ui.media.watch : ui.media.listen} · {item.duration}
        </span>
        <strong className="media-title">{item.title}</strong>
        <p className="media-summary">{item.summary}</p>
        {lead > 0 && <p className="media-silent-note">{ui.media.silentLead}</p>}
        <p className="media-credit">
          {item.performer} · {item.place} · {item.date}
        </p>
        <p className="media-note">{item.note}</p>
        <p className="media-source">
          © {item.rightsHolder} ·{" "}
          <a href={item.licenceUrl} target="_blank" rel="noreferrer">
            {item.licence}
          </a>{" "}
          ·{" "}
          <a href={item.sourceUrl} target="_blank" rel="noreferrer">
            {ui.media.source}
          </a>
        </p>
      </figcaption>
    </figure>
  );
}
