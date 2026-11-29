import { createFileRoute } from "@tanstack/react-router";

import { Home } from "@/components/museum/Home";
import { assertLocale, localeHead } from "@/i18n/route-head";
import { heroSlideOrder } from "@/lib/hero-order";

function LocalizedHomePage() {
  const { heroOrder } = Route.useLoaderData();
  return <Home heroOrder={heroOrder} />;
}

export const Route = createFileRoute("/$lang/")({
  beforeLoad: ({ params }) => assertLocale(params),
  // A new running order per page load, resolved on the server so the HTML and
  // the hydrated tree show the same opening photograph.
  loader: () => ({ heroOrder: heroSlideOrder() }),
  head: ({ params }) => localeHead(params, "home", "/"),
  component: LocalizedHomePage,
});
