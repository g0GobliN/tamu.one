import { Bookmark, BookmarkCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useUi } from "@/i18n";
import { isChapterSaved, toggleSavedChapter } from "@/lib/reading-list";

/**
 * Save or unsave one chapter. The stored state is read after hydration, since
 * the server has no browser storage and the button starts unsaved.
 */
export function SaveChapter({ slug }: { slug: string }) {
  const ui = useUi();
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setSaved(isChapterSaved(slug));
  }, [slug]);

  return (
    <Button
      variant="ghost"
      size="sm"
      aria-pressed={saved}
      onClick={() => setSaved(toggleSavedChapter(slug))}
    >
      {saved ? <BookmarkCheck size={14} /> : <Bookmark size={14} />}
      {saved ? ui.readingList.saved : ui.readingList.save}
    </Button>
  );
}
