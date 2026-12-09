import { createFileRoute } from "@tanstack/react-router";

import { Listening } from "@/components/museum/Listening";
import { assertLocale, localeHead } from "@/i18n/route-head";

export const Route = createFileRoute("/$lang/listening")({
  beforeLoad: ({ params }) => assertLocale(params),
  head: ({ params }) => localeHead(params, "listening", "/listening"),
  component: Listening,
});
