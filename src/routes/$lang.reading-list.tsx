import { createFileRoute } from "@tanstack/react-router";

import { ReadingList } from "@/components/museum/ReadingList";
import { assertLocale, localeHead } from "@/i18n/route-head";

export const Route = createFileRoute("/$lang/reading-list")({
  beforeLoad: ({ params }) => assertLocale(params),
  head: ({ params }) => localeHead(params, "readingList", "/reading-list"),
  component: () => <ReadingList />,
});
