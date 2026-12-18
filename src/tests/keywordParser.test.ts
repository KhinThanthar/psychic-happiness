import { describe, it, expect } from "vitest";
import { parseKeywordFile, inferPath } from "../engine/keywordParser";
describe("keyword parser", () => {
  const path = "/src/data/keywords/food/easy.txt";
  it("normalizes pairs and handles BOM, comments and CRLF", () => {
    const pairs = parseKeywordFile(path, "\uFEFF ကော်ဖီ | လက်ဖက်ရည်\r\n# comment\r\n\nဆန်|ဂျုံ");
    expect(pairs).toHaveLength(2);
    expect(pairs[0]).toMatchObject({ word1: "ကော်ဖီ", word2: "လက်ဖက်ရည်" });
  });
  it("rejects single, empty, identical, non-Burmese or malformed words", () => {
    expect(parseKeywordFile(path, "ဆန်\nဆန်|\n|ဆန်\nဆန်| ဆန်\nဆန်|rice\nဆန်|ဂျုံ|ပဲ")).toEqual([]);
  });
  it("deduplicates pairs in either order with stable IDs", () => {
    const pairs = parseKeywordFile(path, "ဆန်|ဂျုံ\nဂျုံ|ဆန်\nဆန်|ဂျုံ");
    expect(pairs).toHaveLength(1);
    expect(pairs[0].id).toBe(parseKeywordFile(path, "ဂျုံ|ဆန်")[0].id);
  });
  it("infers and validates paths", () => {
    expect(inferPath("/src/data/keywords/animal/hard.txt")).toEqual({
      category: "animal",
      difficulty: "hard",
    });
    expect(inferPath("/src/data/keywords/nope/easy.txt")).toBeNull();
  });
});
