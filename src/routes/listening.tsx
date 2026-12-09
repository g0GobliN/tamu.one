import { createFileRoute } from "@tanstack/react-router";

import { Listening } from "@/components/museum/Listening";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/listening")({
  head: () =>
    pageHead(
      "Listening room",
      "Six recordings of Tamu Kyi speech, Gurung song and drumming that play on this site, each with its performer, place, date and licence.",
      "/listening",
    ),
  component: Listening,
});
