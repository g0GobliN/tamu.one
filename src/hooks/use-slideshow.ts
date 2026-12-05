import { useEffect, useState } from "react";

/**
 * Steps through a list on a fixed interval, one item at a time.
 *
 * The cycle never starts for a reader who has asked their system for reduced
 * motion, so a moving hero stays something the page respects rather than
 * something it does to them. There are no controls: the pictures change on
 * their own.
 */
export function useSlideshow(length: number, intervalMs: number) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setPlaying(!query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (!playing || length < 2 || intervalMs <= 0) return;
    const timer = window.setInterval(() => setIndex((i) => (i + 1) % length), intervalMs);
    return () => window.clearInterval(timer);
  }, [playing, length, intervalMs]);

  return {
    index,
    playing,
    go: (next: number) => setIndex(((next % length) + length) % length),
    toggle: () => setPlaying((p) => !p),
  };
}
