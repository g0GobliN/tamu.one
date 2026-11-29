import { describe, expect, it } from "vitest";
import entries from "../../content/glossary.json";
import { articles } from "@/data/heritage";
import { getGlossary } from "@/lib/glossary";

const bySlug = new Map(articles.map((article) => [article.slug, article]));

describe("Glossary", () => {
  it("keeps every identifier and term unique", () => {
    expect(new Set(entries.map((e) => e.id)).size).toBe(entries.length);
    expect(new Set(entries.map((e) => e.term)).size).toBe(entries.length);
  });

  it("links every entry to a section that exists", () => {
    for (const entry of entries) {
      const article = bySlug.get(entry.article);
      expect(article, entry.id).toBeDefined();
      expect(
        article?.sections[entry.section],
        `${entry.id} → ${entry.article}#section-${entry.section}`,
      ).toBeDefined();
    }
  });

  it("defines every entry in both languages, and not by copying one into the other", () => {
    for (const entry of entries) {
      expect(entry.termNe.trim(), entry.id).not.toBe("");
      expect(entry.definitionEn.trim().length, entry.id).toBeGreaterThan(40);
      expect(entry.definitionNe.trim().length, entry.id).toBeGreaterThan(40);
      expect(entry.definitionNe, entry.id).not.toBe(entry.definitionEn);
    }
  });

  it("resolves the whole glossary in both languages", () => {
    expect(getGlossary("en")).toHaveLength(entries.length);
    expect(getGlossary("ne")).toHaveLength(entries.length);
  });

  it("orders each language by its own alphabet", () => {
    const terms = getGlossary("ne").map((entry) => entry.term);
    expect(terms).toEqual([...terms].sort((a, b) => a.localeCompare(b, "ne")));
  });
});
