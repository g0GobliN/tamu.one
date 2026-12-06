import { createFileRoute } from "@tanstack/react-router";
import { RecentlyReviewed } from "@/components/museum/RecentlyReviewed";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/recently-reviewed")({
  head: () =>
    pageHead(
      "Recently reviewed",
      "The TAMU chapters most recently checked against their sources, newest first.",
      "/recently-reviewed",
    ),
  component: () => <RecentlyReviewed />,
});
