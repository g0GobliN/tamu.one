import { createFileRoute } from "@tanstack/react-router";
import { SearchPage } from "@/components/museum/SearchPage";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/search")({
  head: () =>
    pageHead(
      "Search the library",
      "Search every article in the TAMU library — history, language, culture, homeland and diaspora — and open the passage that matched.",
      "/search",
    ),
  component: SearchPage,
});
