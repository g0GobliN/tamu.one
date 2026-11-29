import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { media } from "@/data/media";

describe("the photographic record", () => {
  it("has one entry per id and per file", () => {
    expect(new Set(media.map((m) => m.id)).size).toBe(media.length);
    expect(new Set(media.map((m) => m.file)).size).toBe(media.length);
  });

  it("serves a real file for every photograph", () => {
    for (const item of media) {
      expect(existsSync(join(process.cwd(), "public", item.url)), item.url).toBe(true);
    }
  });

  it("credits every photograph", () => {
    for (const item of media) {
      expect(item.creator, item.id).not.toBe("");
      expect(item.license, item.id).not.toBe("");
      expect(item.licenseUrl, item.id).toMatch(/^https:\/\//);
    }
  });
});
