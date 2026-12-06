import { createFileRoute } from "@tanstack/react-router";

import { RecentlyReviewed } from "@/components/museum/RecentlyReviewed";
import { assertLocale, localeHead } from "@/i18n/route-head";

export const Route = createFileRoute("/$lang/recently-reviewed")({
  beforeLoad: ({ params }) => assertLocale(params),
  head: ({ params }) => localeHead(params, "recent", "/recently-reviewed"),
  component: () => <RecentlyReviewed />,
});
