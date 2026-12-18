import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  createRound,
  getImposterCount,
  filterKeywords,
  isValidPlayerCount,
} from "../engine/gameEngine";
import type { KeywordEntry } from "../types/keyword";
const entries: KeywordEntry[] = [
  {
    id: "a",
    word: "အာလူး",
    hint: "အစားအစာ",
    category: "food",
    difficulty: "easy",
  },
  { id: "b", word: "ပြင်ဦးလွင်", category: "city", difficulty: "hard" },
];
beforeEach(() => {
  Object.defineProperty(globalThis, "localStorage", {
    value: { getItem: () => null, setItem: () => {} },
    configurable: true,
  });
});
describe("game engine", () => {
  it("uses the required imposter rules", () => {
    expect(getImposterCount(3)).toBe(1);
    expect(getImposterCount(7)).toBe(1);
    expect(getImposterCount(8)).toBe(2);
    expect(getImposterCount(30)).toBe(2);
  });
  it("rejects invalid counts", () => {
    expect(isValidPlayerCount(2)).toBe(false);
    expect(() => getImposterCount(31)).toThrow();
  });
  it("creates unique valid roles", () => {
    const round = createRound(entries, {
      playerCount: 8,
      category: "random",
      difficulty: "easy",
      hints: false,
    });
    expect(round.imposterIndexes).toHaveLength(2);
    expect(new Set(round.imposterIndexes).size).toBe(2);
    expect(round.imposterIndexes.every((i) => i >= 0 && i < 8)).toBe(true);
  });
  it("filters hints and categories", () => {
    expect(
      filterKeywords(entries, {
        playerCount: 5,
        category: "food",
        difficulty: "easy",
        hints: true,
      }).map((e) => e.id),
    ).toEqual(["a"]);
    expect(
      filterKeywords(entries, {
        playerCount: 5,
        category: "city",
        difficulty: "hard",
        hints: false,
      }).map((e) => e.id),
    ).toEqual(["b"]);
  });
  it("rejects empty pools", () => {
    expect(() =>
      createRound(entries, {
        playerCount: 5,
        category: "thing",
        difficulty: "hard",
        hints: false,
      }),
    ).toThrow("No words are available");
  });
});
it("cycles eligible words and keeps a previous round unchanged", () => {
  let data = "";
  Object.defineProperty(globalThis, "localStorage", {
    value: {
      getItem: () => data,
      setItem: (_: string, v: string) => {
        data = v;
      },
    },
    configurable: true,
  });
  const pool = [entries[0], { ...entries[0], id: "c", word: "မုန့်" }];
  const config = {
    playerCount: 7,
    category: "random",
    difficulty: "easy",
    hints: true,
  } as const;
  const first = createRound(pool, config),
    snapshot = JSON.stringify(first);
  const second = createRound(pool, config);
  expect(second.keyword.id).not.toBe(first.keyword.id);
  expect(createRound(pool, config).keyword.id).toBe(first.keyword.id);
  expect(JSON.stringify(first)).toBe(snapshot);
});

it("can draw every seat including Player 1 for every group size", () => {
  let draw = 0;
  vi.stubGlobal("crypto", {
    getRandomValues(buffer: Uint32Array) {
      buffer[0] = draw;
      return buffer;
    },
  });
  try {
    for (let playerCount = 3; playerCount <= 30; playerCount++) {
      for (draw = 0; draw < playerCount; draw++) {
        const round = createRound(entries, {
          playerCount, category: "food", difficulty: "easy", hints: false,
        });
        expect(round.imposterIndexes[0]).toBe(draw);
        expect(new Set(round.imposterIndexes).size).toBe(getImposterCount(playerCount));
      }
    }
  } finally {
    vi.unstubAllGlobals();
  }
});
