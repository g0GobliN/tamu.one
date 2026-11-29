import { createFileRoute } from "@tanstack/react-router";

import { Glossary } from "@/components/museum/Glossary";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/glossary")({
  head: () =>
    pageHead(
      "Glossary",
      "The Tamu Kyi and Nepali terms used across the archive, each defined and linked to the chapter that treats it in full.",
      "/glossary",
    ),
  component: Glossary,
});
