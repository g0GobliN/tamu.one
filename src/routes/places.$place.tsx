import { createFileRoute, notFound } from "@tanstack/react-router";
import { PlacePage } from "@/components/museum/PlacePage";
import { getPlace } from "@/data/places";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/places/$place")({
  loader: ({ params }) => {
    const place = getPlace(params.place);
    if (!place) throw notFound();
    return { place };
  },
  head: ({ loaderData }) => {
    const place = loaderData?.place;
    if (!place) return { meta: [{ title: "Place not found · TAMU" }] };
    return pageHead(
      place.nameEn,
      `The chapters, timeline and photograph of ${place.nameEn}, ${place.regionEn}.`,
      `/places/${place.id}`,
    );
  },
  component: PlaceRoute,
});

function PlaceRoute() {
  const { place } = Route.useLoaderData();
  return <PlacePage placeId={place.id} />;
}
