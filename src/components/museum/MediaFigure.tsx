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
 * The browser's own controls are the only controls: its play button, volume,
 * scrubber and fullscreen are the ones a reader already knows, on a phone and
 * on a desktop, and a second set beside them only repeated the work. The player
 * is written once, on the server, and is not re-rendered on the client: React
 * hydrating a media element reapplies its attributes, which reloads the file and
 * drops whatever the reader had started.
 *
 * A recording whose file opens with silence carries its start time in
 * `data-start-at`. The small script inlined into the document head reads it and
 * moves the reader past the silence the first time playback begins, so the
 * player itself needs no extra button.
 */
export function MediaFigure({ id }: { id: string }) {
  const locale = useLocale();
  const ui = useUi();
  const record = getRecording(id);
  if (!record) return null;
  const item = localizeRecording(record, locale);
  const Icon = item.kind === "video" ? Video : Headphones;
  const lead = item.startAtSeconds ?? 0;
  const leadAttr = lead > 0 ? ` data-start-at="${lead}"` : "";

  const player =
    item.kind === "video"
      ? [
          `<video controls preload="metadata" playsinline`,
          item.poster ? ` poster="${escapeHtml(item.poster)}"` : "",
          leadAttr,
          ` src="${escapeHtml(item.src)}" aria-label="${escapeHtml(item.title)}">`,
          `<a href="${escapeHtml(item.src)}">${escapeHtml(item.title)}</a></video>`,
        ].join("")
      : [
          `<audio controls preload="metadata"${leadAttr} src="${escapeHtml(item.src)}"`,
          ` aria-label="${escapeHtml(item.title)}">`,
          `<a href="${escapeHtml(item.src)}">${escapeHtml(item.title)}</a></audio>`,
        ].join("");

  return (
    <figure className="media-figure" id={`media-${item.id}`}>
      <div
        className={item.kind === "audio" ? "media-frame media-frame-audio" : "media-frame"}
        dangerouslySetInnerHTML={{ __html: player }}
      />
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
