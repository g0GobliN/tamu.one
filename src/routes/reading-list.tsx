import { createFileRoute } from "@tanstack/react-router";
import { ReadingList } from "@/components/museum/ReadingList";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/reading-list")({
  head: () =>
    pageHead(
      "Your reading list",
      "Chapters you have saved in this browser, kept on this device without an account.",
      "/reading-list",
    ),
  component: () => <ReadingList />,
});
