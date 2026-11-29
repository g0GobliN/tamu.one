import { createFileRoute } from "@tanstack/react-router";

import { Glossary } from "@/components/museum/Glossary";
import { assertLocale, localeHead } from "@/i18n/route-head";

export const Route = createFileRoute("/$lang/glossary")({
  beforeLoad: ({ params }) => assertLocale(params),
  head: ({ params }) => localeHead(params, "glossary", "/glossary"),
  component: Glossary,
});
