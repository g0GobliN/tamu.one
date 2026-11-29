import { createFileRoute } from "@tanstack/react-router";

import { SearchPage } from "@/components/museum/SearchPage";
import { assertLocale, localeHead } from "@/i18n/route-head";

export const Route = createFileRoute("/$lang/search")({
  beforeLoad: ({ params }) => assertLocale(params),
  head: ({ params }) => localeHead(params, "search", "/search"),
  component: SearchPage,
});
