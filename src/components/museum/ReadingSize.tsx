import { useEffect, useState } from "react";
import { useUi } from "@/i18n";

const STORAGE_KEY = "tamu:reading-size";
const STEPS = ["sm", "md", "lg"] as const;
type Step = (typeof STEPS)[number];

function storedSize(): Step {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === "sm" || value === "lg" ? value : "md";
  } catch {
    // Storage blocked: the chapter simply stays at its default size.
    return "md";
  }
}

/**
 * Three readable sizes for the long chapters, remembered between visits.
 * The choice is applied to the document so the stylesheet can scale the prose
 * without scaling the navigation, captions or credits around it.
 */
export function ReadingSize() {
  const ui = useUi();
  const [size, setSize] = useState<Step>("md");

  // Read after mount: the server has no storage, and rendering a stored size
  // during hydration would disagree with the HTML it was sent.
  useEffect(() => {
    setSize(storedSize());
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-reading-size", size);
    try {
      localStorage.setItem(STORAGE_KEY, size);
    } catch {
      // Private mode: the size still applies for this page.
    }
  }, [size]);

  const step = (direction: -1 | 1) =>
    setSize((current) => {
      const index = STEPS.indexOf(current) + direction;
      return STEPS[Math.min(STEPS.length - 1, Math.max(0, index))] ?? current;
    });

  return (
    <div className="reading-size" role="group" aria-label={ui.article.textSize}>
      <button
        type="button"
        onClick={() => step(-1)}
        disabled={size === "sm"}
        aria-label={ui.article.textSmaller}
      >
        A−
      </button>
      <button
        type="button"
        className="reading-size-reset"
        onClick={() => setSize("md")}
        disabled={size === "md"}
        aria-label={ui.article.textDefault}
      >
        A
      </button>
      <button
        type="button"
        onClick={() => step(1)}
        disabled={size === "lg"}
        aria-label={ui.article.textLarger}
      >
        A+
      </button>
    </div>
  );
}
