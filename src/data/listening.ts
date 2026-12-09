/**
 * The listening room. The copy lives in `content/listening.json`, and the room
 * plays the recordings the site itself holds, by id, in the order given there.
 * Nothing in the room leaves the page: every file is served from `public/media`.
 */
const rawFiles = import.meta.glob("/content/listening.json", {
  eager: true,
  import: "default",
}) as Record<string, unknown>;

export interface ListeningText {
  eyebrow: string;
  title: string;
  intro: string;
  closing: string;
  closingLabel: string;
}

interface ListeningCatalogue {
  page: { en: ListeningText; ne: ListeningText };
  recordings: string[];
  closingUrl: string;
}

const catalogue = Object.values(rawFiles)[0] as ListeningCatalogue;

/** The recordings to play, in order. */
export const listeningRecordings: string[] = catalogue.recordings;

/** The one line at the end of the room about material held elsewhere. */
export const listeningClosing = { url: catalogue.closingUrl };

export function listeningPage(locale: "en" | "ne"): ListeningText {
  return locale === "ne" ? catalogue.page.ne : catalogue.page.en;
}
