import { createFileRoute } from "@tanstack/react-router";
import { Census } from "@/components/museum/Census";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/census")({
  head: () =>
    pageHead(
      "Census figures",
      "Gurung population and mother-tongue speakers in Nepal's 2011 and 2021 censuses, with the retention series and its sources.",
      "/census",
    ),
  component: () => <Census />,
});
