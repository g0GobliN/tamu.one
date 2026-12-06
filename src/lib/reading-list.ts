/**
 * A reader's own shelf.
 *
 * Saved chapters live in the browser, not on a server: the site has no
 * accounts, and a reading list is not worth inventing one for. Storage is
 * treated as optional, so private mode simply loses the list at the end of the
 * visit rather than breaking the page.
 */
const STORAGE_KEY = "tamu:reading-list";
export const READING_LIST_EVENT = "tamu:reading-list-change";

export interface SavedChapter {
  slug: string;
  /** When it was saved, so the newest can be offered first. */
  at: number;
}

export function readReadingList(): SavedChapter[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((item) =>
      item && typeof item === "object" && typeof (item as SavedChapter).slug === "string"
        ? [{ slug: (item as SavedChapter).slug, at: Number((item as SavedChapter).at) || 0 }]
        : [],
    );
  } catch {
    return [];
  }
}

function write(list: SavedChapter[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // Storage blocked: the button still reflects this page's state.
  }
  window.dispatchEvent(new Event(READING_LIST_EVENT));
}

export function isChapterSaved(slug: string) {
  return readReadingList().some((chapter) => chapter.slug === slug);
}

/** Add or remove a chapter, returning its new state. */
export function toggleSavedChapter(slug: string) {
  const list = readReadingList();
  const existing = list.some((chapter) => chapter.slug === slug);
  const next = existing
    ? list.filter((chapter) => chapter.slug !== slug)
    : [{ slug, at: Date.now() }, ...list];
  write(next);
  return !existing;
}

export function removeSavedChapter(slug: string) {
  write(readReadingList().filter((chapter) => chapter.slug !== slug));
}
