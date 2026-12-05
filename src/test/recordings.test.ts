import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { getRecording, recordings } from "@/data/recordings";

const library = join(process.cwd(), "content", "library");

function articleFiles(): string[] {
  return (readdirSync(library, { recursive: true }) as string[])
    .filter((file) => file.endsWith(".md"))
    .map((file) => join(library, file));
}

function markersIn(file: string): string[] {
  return [...readFileSync(file, "utf8").matchAll(/\[\[media:([a-z0-9-]+)\]\]/g)].map(
    (match) => match[1] ?? "",
  );
}

describe("the recordings", () => {
  it("has one entry per id", () => {
    expect(new Set(recordings.map((item) => item.id)).size).toBe(recordings.length);
  });

  it("serves a real file for every recording, and a poster for every video", () => {
    for (const item of recordings) {
      expect(existsSync(join(process.cwd(), "public", item.src)), item.src).toBe(true);
      if (item.kind === "video") {
        expect(item.poster, item.id).toBeTruthy();
        expect(existsSync(join(process.cwd(), "public", item.poster ?? "")), item.poster).toBe(
          true,
        );
      }
    }
  });

  it("credits every recording", () => {
    for (const item of recordings) {
      for (const field of [
        item.performer,
        item.place,
        item.date,
        item.rightsHolder,
        item.licence,
        item.sourceLabel,
        item.titleEn,
        item.titleNe,
        item.noteEn,
        item.noteNe,
      ]) {
        expect(field, item.id).not.toBe("");
      }
      expect(item.licenceUrl, item.id).toMatch(/^https:\/\//);
      expect(item.sourceUrl, item.id).toMatch(/^https:\/\//);
    }
  });

  it("resolves every inline media marker to a recording", () => {
    const files = articleFiles();
    const markers = files.flatMap(markersIn);
    expect(markers.length).toBeGreaterThan(0);
    for (const id of markers) {
      expect(getRecording(id), id).toBeDefined();
    }
  });
});
