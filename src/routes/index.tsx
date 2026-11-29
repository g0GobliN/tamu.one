import { createFileRoute } from "@tanstack/react-router";
import { Home } from "@/components/museum/Home";
import { heroSlideOrder } from "@/lib/hero-order";
import { pageHead } from "@/lib/seo";

function HomePage() {
  const { heroOrder } = Route.useLoaderData();
  return <Home heroOrder={heroOrder} />;
}

export const Route = createFileRoute("/")({
  // A new running order per page load, resolved on the server so the HTML and
  // the hydrated tree show the same opening photograph.
  loader: () => ({ heroOrder: heroSlideOrder() }),
  head: () =>
    pageHead(
      "The living history of the Gurung people",
      "A journey through the history, language, culture and living heritage of the Gurung (Tamu) people.",
      "/",
    ),
  component: HomePage,
});
