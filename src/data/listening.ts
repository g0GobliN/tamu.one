/**
 * The listening room. The catalogue lives in `content/listening.json`: recordings
 * of Tamu speech and Gurung song that are held by other archives. Each entry keeps
 * the holder, the place, the year, the rights line and a link to the holding
 * archive's own page, because most of these files may not be re-hosted here.
 */
const rawFiles = import.meta.glob("/content/listening.json", {
  eager: true,
  import: "default",
}) as Record<string, unknown>;

export interface ListeningItem {
  id: string;
  kind: "audio" | "video";
  titleEn: string;
  titleNe: string;
  summaryEn: string;
  summaryNe: string;
  noteEn: string;
  noteNe: string;
  holder: string;
  place: string;
  year: string;
  rights: string;
  url: string;
}

export interface ListeningText {
  eyebrow: string;
  title: string;
  intro: string;
  note: string;
}

interface ListeningCatalogue {
  page: { en: ListeningText; ne: ListeningText };
  items: ListeningItem[];
}

const catalogue = Object.values(rawFiles)[0] as ListeningCatalogue;

export const listeningItems: ListeningItem[] = catalogue.items;

export function listeningPage(locale: "en" | "ne"): ListeningText {
  return locale === "ne" ? catalogue.page.ne : catalogue.page.en;
}

/** One language's view of a catalogue entry. */
export function localizeListening(item: ListeningItem, locale: "en" | "ne") {
  return {
    id: item.id,
    kind: item.kind,
    title: locale === "ne" ? item.titleNe : item.titleEn,
    summary: locale === "ne" ? item.summaryNe : item.summaryEn,
    note: locale === "ne" ? item.noteNe : item.noteEn,
    holder: item.holder,
    place: item.place,
    year: item.year,
    rights: item.rights,
    url: item.url,
  };
}
