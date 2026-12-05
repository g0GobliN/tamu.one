/**
 * The recordings played inside the library. The catalogue lives in
 * `content/media.json`, one entry per audio or video file in `public/media`,
 * with its performer, place, rights holder and licence.
 */
const rawFiles = import.meta.glob("/content/media.json", {
  eager: true,
  import: "default",
}) as Record<string, unknown>;

export type RecordingKind = "audio" | "video";

export interface Recording {
  id: string;
  kind: RecordingKind;
  src: string;
  poster?: string;
  /** Where playback should begin, in seconds, when a source opens with silence. */
  startAtSeconds?: number;
  duration: string;
  titleEn: string;
  titleNe: string;
  summaryEn: string;
  summaryNe: string;
  performer: string;
  place: string;
  date: string;
  rightsHolder: string;
  licence: string;
  licenceUrl: string;
  sourceUrl: string;
  sourceLabel: string;
  noteEn: string;
  noteNe: string;
}

/** One language's view of a recording. */
export interface LocalizedRecording {
  id: string;
  kind: RecordingKind;
  src: string;
  poster?: string;
  startAtSeconds?: number;
  duration: string;
  title: string;
  summary: string;
  performer: string;
  place: string;
  date: string;
  rightsHolder: string;
  licence: string;
  licenceUrl: string;
  sourceUrl: string;
  sourceLabel: string;
  note: string;
}

export const recordings = (Object.values(rawFiles)[0] ?? []) as Recording[];

export type RecordingId = string;

export function getRecording(id: string): Recording | undefined {
  return recordings.find((recording) => recording.id === id);
}

export function localizeRecording(recording: Recording, locale: "en" | "ne"): LocalizedRecording {
  return {
    id: recording.id,
    kind: recording.kind,
    src: recording.src,
    duration: recording.duration,
    performer: recording.performer,
    place: recording.place,
    date: recording.date,
    rightsHolder: recording.rightsHolder,
    licence: recording.licence,
    licenceUrl: recording.licenceUrl,
    sourceUrl: recording.sourceUrl,
    sourceLabel: recording.sourceLabel,
    title: locale === "ne" ? recording.titleNe : recording.titleEn,
    summary: locale === "ne" ? recording.summaryNe : recording.summaryEn,
    note: locale === "ne" ? recording.noteNe : recording.noteEn,
    ...(recording.poster ? { poster: recording.poster } : {}),
    ...(recording.startAtSeconds ? { startAtSeconds: recording.startAtSeconds } : {}),
  };
}
