import { describe, expect, it } from "vitest";
import { parseByteRange } from "@/lib/media-range";

describe("byte ranges for the inline recordings", () => {
  it("reads a closed range", () => {
    expect(parseByteRange("bytes=0-1023", 5000)).toEqual({ start: 0, end: 1023 });
  });

  it("reads an open-ended range to the end of the file", () => {
    expect(parseByteRange("bytes=4000-", 5000)).toEqual({ start: 4000, end: 4999 });
  });

  it("reads a suffix range, which is how Safari asks for the tail", () => {
    expect(parseByteRange("bytes=-500", 5000)).toEqual({ start: 4500, end: 4999 });
  });

  it("clamps an end past the file size", () => {
    expect(parseByteRange("bytes=4990-9999", 5000)).toEqual({ start: 4990, end: 4999 });
  });

  it("rejects a range that starts past the file", () => {
    expect(parseByteRange("bytes=5000-", 5000)).toBe("unsatisfiable");
  });

  it("ignores units and multi-range requests it does not serve", () => {
    expect(parseByteRange("items=0-10", 5000)).toBeNull();
    expect(parseByteRange("bytes=0-10,20-30", 5000)).toBeNull();
  });
});
