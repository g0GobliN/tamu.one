import { media, type MediaId } from "@/data/media";

/**
 * Every photograph in the archive drifts behind the opening words, so the hero
 * is a window on the whole collection rather than the same six pictures.
 */
export const heroPhotoIds: readonly MediaId[] = media.map((item) => item.id);

export type HeroPhotoId = (typeof heroPhotoIds)[number];

/**
 * A fresh running order for the hero, so a reader who reloads or returns does
 * not always meet the same photograph first.
 *
 * Both home routes shuffle in their loader: it runs once per request on the
 * server and once per visit on the client, and the order travels in the loader
 * data. The server HTML and the hydrated tree therefore agree on which photo is
 * showing, so the opening never swaps out from under the reader after paint.
 */
export function heroSlideOrder(random: () => number = Math.random): HeroPhotoId[] {
  const order = [...heroPhotoIds];
  for (let i = order.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j]!, order[i]!];
  }
  return order;
}
