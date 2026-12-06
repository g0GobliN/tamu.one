import { createFileRoute } from "@tanstack/react-router";
import { Places } from "@/components/museum/Places";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/places/")({
  head: () =>
    pageHead(
      "Places",
      "Villages and landscapes of the Gurung homeland, each gathered with its chapters, timeline and photograph.",
      "/places",
    ),
  component: () => <Places />,
});
