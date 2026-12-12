import { ArrowUpRight } from "lucide-react";
import { getMedia, type MediaId } from "@/data/media";
import { localizePlace, places } from "@/data/places";
import { getArticleBySlug } from "@/i18n/content";
import { useLocale, useUi } from "@/i18n";
import { localizeMedia } from "@/i18n/media-ne";
import { AppLink } from "./AppLink";
import { PlaceMap } from "./PlaceMap";

/** Every place that has enough chapters to gather into a hub. */
export function Places() {
  const ui = useUi();
  const locale = useLocale();

  return (
    <main id="main-content" tabIndex={-1} className="library-page places-page">
      <section className="page-heading">
        <span className="eyebrow">{ui.places.eyebrow}</span>
        <h1>{ui.places.title}</h1>
        <p>{ui.places.intro}</p>
      </section>
      <PlaceMap />
      <section className="library-content">
        <div className="place-grid">
          {places.map((place) => {
            const localized = localizePlace(place, locale);
            const article = getArticleBySlug(place.article, locale);
            const photo = place.image
              ? localizeMedia(getMedia(place.image as MediaId), locale)
              : undefined;
            return (
              <AppLink
                key={place.id}
                to="/places/$place"
                params={{ place: place.id }}
                className="place-card"
              >
                {photo && (
                  <img src={photo.url} alt={photo.title} width={640} height={420} loading="lazy" />
                )}
                <span className="place-card-body">
                  <span className="eyebrow">{localized.region}</span>
                  <h2>{localized.name}</h2>
                  <p>{article?.summary}</p>
                  <span className="place-card-count">
                    {place.slugs.length} {ui.places.chapterCount}
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </span>
                </span>
              </AppLink>
            );
          })}
        </div>
        <p className="research-note">{ui.places.note}</p>
      </section>
    </main>
  );
}
