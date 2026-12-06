import { ArrowUpRight } from "lucide-react";
import { getMedia, type MediaId } from "@/data/media";
import { getPlace, localizePlace, places } from "@/data/places";
import { getArticleBySlug, getTimeline } from "@/i18n/content";
import { useLocale, useUi } from "@/i18n";
import { localizeMedia } from "@/i18n/media-ne";
import { ArticleCard } from "./ArticleCard";
import { AppLink } from "./AppLink";

/**
 * One place, gathered: the chapter that belongs to it, the other chapters that
 * touch it, its dated moments and its photograph. Nothing is retold — every
 * piece is already written and sourced elsewhere in the archive.
 */
export function PlacePage({ placeId }: { placeId: string }) {
  const ui = useUi();
  const locale = useLocale();
  const place = getPlace(placeId);
  if (!place) return null;

  const localized = localizePlace(place, locale);
  const intro = getArticleBySlug(place.article, locale);
  const chapters = place.slugs.flatMap((slug) => {
    const article = getArticleBySlug(slug, locale);
    return article ? [article] : [];
  });
  const moments = getTimeline(locale)
    .filter((event) => event.slugs.some((slug) => place.slugs.includes(slug)))
    .sort((a, b) => a.sort - b.sort)
    .slice(0, 6);
  const photo = place.image ? localizeMedia(getMedia(place.image as MediaId), locale) : undefined;

  return (
    <main id="main-content" tabIndex={-1} className="place-page">
      <section className="page-heading heading-split">
        <div>
          <span className="eyebrow">{localized.region}</span>
          <h1>{localized.name}</h1>
          <p>{intro?.summary}</p>
        </div>
        {photo && (
          <figure className="heading-figure">
            <img src={photo.url} alt={photo.title} width={1280} height={853} />
            <figcaption>
              {photo.title} · {photo.creator} · {photo.license}
            </figcaption>
          </figure>
        )}
      </section>

      <section className="place-chapters">
        <div className="section-heading">
          <h2>{ui.places.chapters}</h2>
        </div>
        <div className="article-grid">
          {chapters.map((chapter) => (
            <ArticleCard key={chapter.slug} article={chapter} />
          ))}
        </div>
      </section>

      {moments.length > 0 && (
        <section className="place-moments">
          <div className="section-heading">
            <h2>{ui.places.timeline}</h2>
            <AppLink to="/timeline" className="text-link">
              {ui.places.allMoments} <ArrowUpRight size={16} />
            </AppLink>
          </div>
          <ol className="place-moment-list">
            {moments.map((event) => (
              <li key={`${event.sort}-${event.year}`}>
                <span>{event.year}</span>
                <div>
                  <strong>{event.title}</strong>
                  <p>{event.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}

      <nav className="place-others" aria-label={ui.places.otherPlaces}>
        <span className="eyebrow">{ui.places.otherPlaces}</span>
        <div>
          {places
            .filter((other) => other.id !== place.id)
            .map((other) => (
              <AppLink key={other.id} to="/places/$place" params={{ place: other.id }}>
                {localizePlace(other, locale).name}
              </AppLink>
            ))}
        </div>
      </nav>
    </main>
  );
}
