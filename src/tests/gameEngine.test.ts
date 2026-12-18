import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  createRound,
  playerWord,
  getImposterCount,
  filterKeywords,
  isValidPlayerCount,
} from "../engine/gameEngine";
import type { KeywordEntry } from "../types/keyword";
const entries: KeywordEntry[] = [
  {
    id: "a",
    word1: "အာလူး",
    word2: "ကန်စွန်းဥ",
    category: "food",
    difficulty: "easy",
  },
  { id: "b", word1: "ပြင်ဦးလွင်", word2: "ကလော", category: "city", difficulty: "hard" },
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
  it("creates unique valid roles with matching civilian and imposter words", () => {
    const round = createRound(entries, {
      playerCount: 8,
      category: "random",
      difficulty: "easy",
    });
    expect(round.imposterIndexes).toHaveLength(2);
    expect(new Set(round.imposterIndexes).size).toBe(2);
    expect(round.imposterIndexes.every((i) => i >= 0 && i < 8)).toBe(true);

    const civilianWords = Array.from({ length: 8 }, (_, i) => i)
      .filter((i) => !round.imposterIndexes.includes(i))
      .map((i) => playerWord(round, i));
    const imposterWords = round.imposterIndexes.map((i) => playerWord(round, i));

    expect(new Set(civilianWords)).toEqual(new Set([round.civilianWord]));
    expect(new Set(imposterWords)).toEqual(new Set([round.imposterWord]));
    expect(round.civilianWord).not.toBe(round.imposterWord);
  });
  it("filters difficulty and categories", () => {
    expect(
      filterKeywords(entries, {
        playerCount: 5,
        category: "food",
        difficulty: "easy",
      }).map((e) => e.id),
    ).toEqual(["a"]);
    expect(
      filterKeywords(entries, {
        playerCount: 5,
        category: "city",
        difficulty: "hard",
      }).map((e) => e.id),
    ).toEqual(["b"]);
  });
  it("shuffles imposter seats instead of assigning them in player order", () => {
    vi.stubGlobal("crypto", {
      getRandomValues(buffer: Uint32Array) {
        buffer[0] = 7;
        return buffer;
      },
    });
    try {
      const round = createRound(entries, {
        playerCount: 8,
        category: "random",
        difficulty: "easy",
      });
      expect(round.imposterIndexes).toHaveLength(2);
      expect(round.imposterIndexes).not.toEqual([0, 1]);
    } finally {
      vi.unstubAllGlobals();
    }
  });
  it("rejects empty pools", () => {
    expect(() =>
      createRound(entries, {
        playerCount: 5,
        category: "thing",
        difficulty: "hard",
      }),
    ).toThrow("No word pairs are available");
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
  const pool = [entries[0], { ...entries[0], id: "c", word1: "မုန့်" }];
  const config = {
    playerCount: 7,
    category: "random",
    difficulty: "easy",
  } as const;
  const first = createRound(pool, config),
    snapshot = JSON.stringify(first);
  const second = createRound(pool, config);
  expect(second.pair.id).not.toBe(first.pair.id);
  expect(createRound(pool, config).pair.id).toBe(first.pair.id);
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
          playerCount, category: "food", difficulty: "easy",
        });
        expect(round.civilianWord).toBe(draw % 2 ? entries[0].word2 : entries[0].word1);
        expect(round.imposterWord).not.toBe(round.civilianWord);
        for (let seat = 0; seat < playerCount; seat++) {
          const expected = round.imposterIndexes.includes(seat)
            ? round.imposterWord
            : round.civilianWord;
          expect(playerWord(round, seat)).toBe(expected);
        }
        expect(round.imposterIndexes[0]).toBe(draw);
        expect(new Set(round.imposterIndexes).size).toBe(getImposterCount(playerCount));
      }
    }
  } finally {
    vi.unstubAllGlobals();
  }
});
