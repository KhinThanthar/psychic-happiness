import type { GameConfig, Round } from "../types/game";
import type { KeywordEntry } from "../types/keyword";
import { randomInt, fisherYates } from "./random";
import { loadRecentWords, rememberWord } from "./recentWords";

export function isValidPlayerCount(count: number) {
  return Number.isInteger(count) && count >= 3 && count <= 30;
}
export function getImposterCount(count: number) {
  if (!isValidPlayerCount(count)) throw new Error("Invalid player count");
  return count > 7 ? 2 : 1;
}
export function filterKeywords(entries: KeywordEntry[], config: GameConfig) {
  return entries.filter(
    (entry) =>
      (!config.category ||
        config.category === "random" ||
        entry.category === config.category) &&
      entry.difficulty === config.difficulty &&
      (config.hints
        ? Boolean(
            entry.hint?.trim() &&
            !entry.hint.includes(entry.word) &&
            entry.hint !== entry.word,
          )
        : true),
  );
}
export function createRound(
  entries: KeywordEntry[],
  config: GameConfig,
): Round {
  if (!isValidPlayerCount(config.playerCount))
    throw new Error("Invalid player count");
  const pool = filterKeywords(entries, config);
  if (!pool.length)
    throw new Error(
      config.hints
        ? "No words with hints are available for this selection. Choose another category or turn off hints."
        : "No words are available for this selection. Please choose another category or difficulty.",
    );
  const history = loadRecentWords();
  const eligible = new Set(pool.map((entry) => entry.id));
  const used = history.filter((id) => eligible.has(id));
  const recycled = used.length >= pool.length;
  const recent = new Set(recycled && pool.length > 1 ? used.slice(0, 1) : used);
  const fresh = pool.filter((entry) => !recent.has(entry.id));
  const candidates = fresh.length ? fresh : pool;
  const keyword = candidates[randomInt(candidates.length)];
  rememberWord(keyword.id, recycled ? eligible : undefined);
  const indexes = fisherYates(
    Array.from({ length: config.playerCount }, (_, i) => i),
  ).slice(0, getImposterCount(config.playerCount));
  return {
    config: { ...config },
    keyword: { ...keyword },
    imposterIndexes: indexes,
  };
}
