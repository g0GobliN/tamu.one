import { createFileRoute } from "@tanstack/react-router";

import { Listening } from "@/components/museum/Listening";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/listening")({
  head: () =>
    pageHead(
      "Listening room",
      "Recordings of Tamu Kyi speech and Gurung song, held by the archives that made them, with the rights of each stated plainly.",
      "/listening",
    ),
  component: Listening,
});
