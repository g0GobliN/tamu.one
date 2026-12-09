/**
 * The listening room. The copy lives in `content/listening.json`, and the room
 * plays the recordings the site itself holds, by id, in the order given there.
 * Nothing in the room leaves the page: every file is served from `public/media`.
 *
 * The second part of the catalogue is a list, not a player: the 1917 discs at
 * the Lautarchiv are released only under a signed use agreement, so the room
 * describes each one and links to the archive's own catalogue entry instead.
 */
const rawFiles = import.meta.glob("/content/listening.json", {
  eager: true,
  import: "default",
}) as Record<string, unknown>;

export interface ListeningText {
  eyebrow: string;
  title: string;
  intro: string;
}

export interface ListeningArchiveText {
  title: string;
  intro: string;
  note: string;
}

export interface ListeningArchiveItem {
  disc: string;
  label: string;
  speaker: string;
  origin: string;
  duration: string;
  url: string;
}

interface ArchiveItemFile {
  disc: string;
  labelEn: string;
  labelNe: string;
  speaker: string;
  origin: string;
  duration: string;
  url: string;
}

interface ListeningCatalogue {
  page: { en: ListeningText; ne: ListeningText };
  recordings: string[];
  archive: { en: ListeningArchiveText; ne: ListeningArchiveText };
  archiveItems: ArchiveItemFile[];
}

const catalogue = Object.values(rawFiles)[0] as ListeningCatalogue;

/** The recordings to play, in order. */
export const listeningRecordings: string[] = catalogue.recordings;

export function listeningPage(locale: "en" | "ne"): ListeningText {
  return locale === "ne" ? catalogue.page.ne : catalogue.page.en;
}

/** The 1917 discs: a description of material held by another archive. */
export function listeningArchive(locale: "en" | "ne"): {
  text: ListeningArchiveText;
  items: ListeningArchiveItem[];
} {
  return {
    text: locale === "ne" ? catalogue.archive.ne : catalogue.archive.en,
    items: catalogue.archiveItems.map((item) => ({
      disc: item.disc,
      label: locale === "ne" ? item.labelNe : item.labelEn,
      speaker: item.speaker,
      origin: item.origin,
      duration: item.duration,
      url: item.url,
    })),
  };
}
