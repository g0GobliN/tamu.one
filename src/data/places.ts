/**
 * The places the archive can gather around.
 *
 * A place hub adds no new prose: its introduction is the summary of the chapter
 * that belongs to the place, and its other chapters are ordinary library
 * articles. The only new text is the place name in both scripts and the
 * administrative region, which are not claims about history.
 */
import raw from "../../content/places.json";
import { defaultLocale, type Locale } from "@/i18n/locales";

export interface PlaceCoordinates {
  lat: number;
  lon: number;
  /** The OpenStreetMap object the coordinate is read from. */
  osm: string;
}

export interface PlaceRecord {
  id: string;
  nameEn: string;
  nameNe: string;
  regionEn: string;
  regionNe: string;
  /** The chapter whose summary introduces the place. */
  article: string;
  image?: string;
  /** Present only where an OpenStreetMap object gives a checkable point. */
  coordinates?: PlaceCoordinates;
  /** Chapters shown on the hub, including `article`. */
  slugs: string[];
}

export const places = raw as PlaceRecord[];

export function getPlace(id: string) {
  return places.find((place) => place.id === id);
}

export function localizePlace(place: PlaceRecord, locale: Locale) {
  const english = locale === defaultLocale;
  return {
    name: english ? place.nameEn : place.nameNe,
    region: english ? place.regionEn : place.regionNe,
  };
}
