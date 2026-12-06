import { createFileRoute } from "@tanstack/react-router";

import { Census } from "@/components/museum/Census";
import { assertLocale, localeHead } from "@/i18n/route-head";

export const Route = createFileRoute("/$lang/census")({
  beforeLoad: ({ params }) => assertLocale(params),
  head: ({ params }) => localeHead(params, "census", "/census"),
  component: () => <Census />,
});
