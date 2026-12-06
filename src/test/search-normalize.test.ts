import { describe, expect, it } from "vitest";
import { getArticles } from "@/i18n/content";
import { articleMatches } from "@/lib/article-search";
import { foldText, transliterateDevanagari } from "@/lib/search-normalize";

describe("Search folding", () => {
  it("transliterates Devanagari into the same Latin form the archive writes", () => {
    expect(transliterateDevanagari("तामु")).toBe("tamu");
    expect(transliterateDevanagari("कास्की")).toBe("kaski");
    // A word-final inherent vowel is written out by the transliteration and
    // dropped by the fold, so both sides of a search still agree.
    expect(transliterateDevanagari("मनाङ")).toBe("mananga");
    expect(foldText("मनाङ")).toBe("manang");
  });

  it("treats a Devanagari word and its Latin spelling as one term", () => {
    expect(foldText("तामु")).toBe(foldText("Tamu"));
    expect(foldText("गुरुङ")).toBe(foldText("Gurung"));
  });

  it("folds the two names the archive uses for the people together", () => {
    expect(foldText("Gurung")).toBe(foldText("Tamu"));
  });

  it("ignores case, diacritics and extra spacing", () => {
    expect(foldText("  GURŪNG  ")).toBe(foldText("gurung"));
    expect(foldText("Tamu Kyi")).toBe(foldText("tamu   kyi"));
  });

  it("finds a chapter by a spelling the chapter does not itself use", () => {
    const chapter = getArticles("en").find((article) => article.slug === "gurung-and-tamu");
    expect(chapter).toBeDefined();
    expect(chapter && articleMatches(chapter, "gurung", "en")).toBe(true);
    expect(chapter && articleMatches(chapter, "तामु", "en")).toBe(true);
    expect(chapter && articleMatches(chapter, "zzzz-not-a-word", "en")).toBe(false);
  });
});
