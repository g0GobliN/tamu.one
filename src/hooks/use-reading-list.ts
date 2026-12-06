import { useEffect, useState } from "react";
import {
  readReadingList,
  READING_LIST_EVENT,
  removeSavedChapter,
  toggleSavedChapter,
  type SavedChapter,
} from "@/lib/reading-list";

/**
 * The saved shelf, kept in step with the browser rather than with a server.
 * Every tab hears about a change, and the state starts empty so the server and
 * the first client render agree.
 */
export function useReadingList() {
  const [items, setItems] = useState<SavedChapter[]>([]);

  useEffect(() => {
    const sync = () => setItems(readReadingList());
    sync();
    window.addEventListener(READING_LIST_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(READING_LIST_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return {
    items,
    savedSlugs: items.map((chapter) => chapter.slug),
    toggle: (slug: string) => toggleSavedChapter(slug),
    remove: (slug: string) => removeSavedChapter(slug),
  };
}
