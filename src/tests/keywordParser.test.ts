import { describe, it, expect } from "vitest";
import { parseKeywordFile, inferPath } from "../engine/keywordParser";
describe("keyword parser", () => {
  it("parses pairs and keyword-only lines", () => {
    const entries = parseKeywordFile(
      "/src/data/keywords/food/easy.txt",
      "မုန့်ဟင်းခါး|မနက်စာ\nမုန့်လုံးရေပေါ်",
    );
    expect(entries).toHaveLength(2);
    expect(entries[0].hint).toBe("မနက်စာ");
    expect(entries[1].hint).toBeUndefined();
  });
  it("removes BOM and handles CRLF/comments", () => {
    const entries = parseKeywordFile(
      "/src/data/keywords/city/medium.txt",
      "\uFEFFရန်ကုန်|စီးပွားရေး\r\n# comment\r\nမန္တလေး|နန်းတော်",
    );
    expect(entries).toHaveLength(2);
  });
  it("rejects malformed and duplicate lines", () => {
    const entries = parseKeywordFile(
      "/src/data/keywords/place/hard.txt",
      "ကျောင်း|စာသင်|ထပ်\nဘုရား\nဘုရား",
    );
    expect(entries).toHaveLength(1);
  });
  it("infers and validates paths", () => {
    expect(inferPath("/src/data/keywords/animal/hard.txt")).toEqual({
      category: "animal",
      difficulty: "hard",
    });
    expect(inferPath("/src/data/keywords/nope/easy.txt")).toBeNull();
  });
});
