import { createFileRoute } from "@tanstack/react-router";

import { Places } from "@/components/museum/Places";
import { assertLocale, localeHead } from "@/i18n/route-head";

export const Route = createFileRoute("/$lang/places/")({
  beforeLoad: ({ params }) => assertLocale(params),
  head: ({ params }) => localeHead(params, "places", "/places"),
  component: () => <Places />,
});
