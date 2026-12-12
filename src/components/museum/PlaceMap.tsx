import { localizePlace, places } from "@/data/places";
import { useLocale, useUi } from "@/i18n";
import { AppLink } from "./AppLink";

/**
 * A small, still map of the places in the archive.
 *
 * There is no map library and no key: the tiles are ordinary OpenStreetMap
 * images placed with the same Web Mercator formula the tile server uses, and
 * every pin reads its position from `content/places.json`. A place without a
 * checkable OpenStreetMap point gets no pin, so the map never invents one.
 */
const ZOOM = 9;
const TILE = 256;
const COLUMNS = 3;
const ROWS = 2;
const WORLD = TILE * 2 ** ZOOM;
const VIEW_WIDTH = COLUMNS * TILE;
const VIEW_HEIGHT = ROWS * TILE;

/** Where a name sits, so the close pins at Sikles and Kohla do not collide. */
const LABEL_PLACEMENT: Record<string, "above" | "below"> = {
  ghandruk: "above",
  sikles: "below",
  manang: "above",
  lamjung: "below",
  kohla: "above",
  dhorpatan: "below",
};

function project(lat: number, lon: number) {
  const rad = (lat * Math.PI) / 180;
  return {
    x: ((lon + 180) / 360) * WORLD,
    y: ((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) * WORLD,
  };
}

function percent(offset: number, size: number) {
  return `${(offset / size) * 100}%`;
}

export function PlaceMap() {
  const ui = useUi();
  const locale = useLocale();

  const pinned = places.flatMap((place) =>
    place.coordinates
      ? [
          {
            place,
            coordinates: place.coordinates,
            point: project(place.coordinates.lat, place.coordinates.lon),
          },
        ]
      : [],
  );
  if (pinned.length === 0) return null;

  const xs = pinned.map(({ point }) => point.x);
  const ys = pinned.map(({ point }) => point.y);
  const originX = (Math.min(...xs) + Math.max(...xs)) / 2 - VIEW_WIDTH / 2;
  const originY = (Math.min(...ys) + Math.max(...ys)) / 2 - VIEW_HEIGHT / 2;

  const tiles: { x: number; y: number }[] = [];
  for (
    let x = Math.floor(originX / TILE);
    x <= Math.floor((originX + VIEW_WIDTH - 1) / TILE);
    x += 1
  ) {
    for (
      let y = Math.floor(originY / TILE);
      y <= Math.floor((originY + VIEW_HEIGHT - 1) / TILE);
      y += 1
    ) {
      tiles.push({ x, y });
    }
  }

  return (
    <section className="place-map-section" aria-labelledby="places-map-title">
      <h2 id="places-map-title">{ui.places.mapTitle}</h2>
      <p className="place-map-intro">{ui.places.mapIntro}</p>
      <figure className="place-map-figure">
        <div className="place-map-frame">
          <div className="place-map" role="group" aria-label={ui.places.mapLabel}>
            {tiles.map((tile) => (
              <img
                key={`${tile.x}-${tile.y}`}
                className="map-tile"
                src={`https://tile.openstreetmap.org/${ZOOM}/${tile.x}/${tile.y}.png`}
                alt=""
                width={TILE}
                height={TILE}
                loading="lazy"
                decoding="async"
                style={{
                  left: percent(tile.x * TILE - originX, VIEW_WIDTH),
                  top: percent(tile.y * TILE - originY, VIEW_HEIGHT),
                  width: percent(TILE, VIEW_WIDTH),
                  height: percent(TILE, VIEW_HEIGHT),
                }}
              />
            ))}
            {pinned.map(({ place, point }) => {
              const { name, region } = localizePlace(place, locale);
              const placement = LABEL_PLACEMENT[place.id] ?? "below";
              return (
                <AppLink
                  key={place.id}
                  to="/places/$place"
                  params={{ place: place.id }}
                  className={`map-pin map-pin-${placement}`}
                  style={{
                    left: percent(point.x - originX, VIEW_WIDTH),
                    top: percent(point.y - originY, VIEW_HEIGHT),
                  }}
                  aria-label={`${name}, ${region}`}
                >
                  <span className="map-pin-dot" aria-hidden="true" />
                  <span className="map-pin-label">{name}</span>
                </AppLink>
              );
            })}
            <a
              className="map-attribution"
              href="https://www.openstreetmap.org/copyright"
              target="_blank"
              rel="noreferrer"
            >
              © OpenStreetMap contributors
            </a>
          </div>
        </div>
        <figcaption className="place-map-caption">
          <p>{ui.places.mapCredit}</p>
          <p>
            {ui.places.mapCoordinates}{" "}
            {pinned.map(({ place, coordinates }, index) => (
              <span key={place.id}>
                {index > 0 ? " · " : null}
                <a href={coordinates.osm} target="_blank" rel="noreferrer">
                  {localizePlace(place, locale).name}
                </a>
              </span>
            ))}
          </p>
          <p>{ui.places.mapLamjungNote}</p>
        </figcaption>
      </figure>
    </section>
  );
}
