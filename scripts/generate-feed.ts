// Generates dist/client/feed.xml after `vite build`, so the feed can never
// drift from the library: one item per Markdown file in content/library/,
// newest review first. The same rule the sitemap follows — read the content,
// never a list that has to be kept in step by hand.
//
// Run directly with: bun scripts/generate-feed.ts

import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const libraryDir = join(root, "content/library");
const outFile = join(root, "dist/client/feed.xml");
const site = "https://tamu.one";

interface FeedItem {
  slug: string;
  title: string;
  summary: string;
  category: string;
  reviewed: string;
  time: number;
}

function field(source: string, key: string) {
  return source.match(new RegExp(`^${key}:\\s*(.+)$`, "m"))?.[1]?.trim();
}

function escapeXml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

async function collectItems(): Promise<FeedItem[]> {
  const items: FeedItem[] = [];
  for (const shelf of await readdir(libraryDir)) {
    for (const file of await readdir(join(libraryDir, shelf))) {
      if (!file.endsWith(".md")) continue;
      const source = await readFile(join(libraryDir, shelf, file), "utf8");
      const slug = field(source, "slug") ?? file.slice(0, -".md".length);
      const title = field(source, "titleEn");
      const summary = field(source, "summaryEn");
      const category = field(source, "category");
      const reviewed = field(source, "reviewed");
      if (!title || !summary || !reviewed) continue;
      const time = Date.parse(reviewed);
      items.push({
        slug,
        title,
        summary,
        category: category ?? shelf,
        reviewed,
        time: Number.isNaN(time) ? 0 : time,
      });
    }
  }
  return items.sort((a, b) => b.time - a.time);
}

const items = await collectItems();
const latest = items[0]?.time ?? Date.now();

const xml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
  "  <channel>",
  "    <title>TAMU — the living history of the Gurung people</title>",
  `    <link>${site}/</link>`,
  "    <description>Sourced chapters on Gurung history, language, culture, spirituality, homeland and diaspora, with the date each was last reviewed.</description>",
  "    <language>en</language>",
  `    <lastBuildDate>${new Date(latest).toUTCString()}</lastBuildDate>`,
  `    <atom:link href="${site}/feed.xml" rel="self" type="application/rss+xml"/>`,
  ...items.flatMap((item) => {
    const url = `${site}/library/${item.slug}`;
    return [
      "    <item>",
      `      <title>${escapeXml(item.title)}</title>`,
      `      <link>${url}</link>`,
      `      <guid isPermaLink="true">${url}</guid>`,
      `      <pubDate>${new Date(item.time).toUTCString()}</pubDate>`,
      `      <category>${escapeXml(item.category)}</category>`,
      `      <description>${escapeXml(item.summary)}</description>`,
      "    </item>",
    ];
  }),
  "  </channel>",
  "</rss>",
  "",
].join("\n");

await mkdir(join(root, "dist/client"), { recursive: true });
await writeFile(outFile, xml, "utf8");

console.log(`feed.xml: ${items.length} chapters written to ${outFile}`);
