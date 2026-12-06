import { createFileRoute, notFound } from "@tanstack/react-router";

import { PlacePage } from "@/components/museum/PlacePage";
import { getPlace } from "@/data/places";
import { localeFromParams } from "@/i18n";
import { assertLocale } from "@/i18n/route-head";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/$lang/places/$place")({
  beforeLoad: ({ params }) => assertLocale(params),
  loader: ({ params }) => {
    const place = getPlace(params.place);
    if (!place) throw notFound();
    return { place };
  },
  head: ({ params, loaderData }) => {
    const locale = localeFromParams(params);
    const place = loaderData?.place;
    if (!place) return { meta: [{ title: "Place not found · TAMU" }] };
    return pageHead(
      place.nameNe,
      `${place.nameNe}, ${place.regionNe} — यस ठाउँका अध्याय, समयरेखा र तस्बिर।`,
      `/places/${place.id}`,
      locale,
    );
  },
  component: PlaceRoute,
});

function PlaceRoute() {
  const { place } = Route.useLoaderData();
  return <PlacePage placeId={place.id} />;
}
