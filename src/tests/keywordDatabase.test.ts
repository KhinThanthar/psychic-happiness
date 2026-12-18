import { describe, it, expect } from "vitest";
import { keywordDatabase } from "../engine/keywordLoader";

describe("keyword dataset", () => {
  it("contains 360 initial entries across 18 category/difficulty pools", () => {
    expect(new Set(keywordDatabase.map((e) => [e.word1, e.word2].sort().join("|"))).size).toBe(
      keywordDatabase.length,
    );
    expect(keywordDatabase.length).toBeGreaterThanOrEqual(360);
    const ids = new Set(keywordDatabase.map((entry) => entry.id));
    expect(ids.size).toBe(keywordDatabase.length);
    for (const category of [
      "food",
      "city",
      "place",
      "job",
      "thing",
      "animal",
    ]) {
      for (const difficulty of ["easy", "medium", "hard"]) {
        expect(
          keywordDatabase.filter(
            (entry) =>
              entry.category === category && entry.difficulty === difficulty,
          ).length,
        ).toBeGreaterThanOrEqual(20);
      }
    }
  });
  it("contains distinct Burmese words in each pair", () => {
    for (const { word1, word2 } of keywordDatabase) {
      expect(word1).not.toBe(word2);
      expect(word1).toMatch(/\p{Script=Myanmar}/u);
      expect(word2).toMatch(/\p{Script=Myanmar}/u);
    }
  });
});
