import { describe, it, expect } from "vitest";
import { keywordDatabase } from "../engine/keywordLoader";

describe("keyword dataset", () => {
  it("contains 360 initial entries across 18 category/difficulty pools", () => {
    expect(new Set(keywordDatabase.map((e) => e.word)).size).toBe(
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
  it("uses valid hints without exposing the full secret word", () => {
    for (const entry of keywordDatabase) {
      if (entry.hint) {
        expect(entry.hint.length).toBeGreaterThan(0);
        expect(entry.hint.includes(entry.word)).toBe(false);
      }
    }
  });
});
