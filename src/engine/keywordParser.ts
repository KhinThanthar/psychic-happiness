import type { Category, Difficulty, KeywordEntry } from "../types/keyword";
export function inferPath(
  path: string,
): { category: Category; difficulty: Difficulty } | null {
  const match = path.match(/keywords\/([^/]+)\/([^/]+)\.txt$/);
  if (!match) return null;
  const categories = ["food", "city", "place", "job", "thing", "animal"];
  const difficulties = ["easy", "medium", "hard"];
  if (!categories.includes(match[1]) || !difficulties.includes(match[2]))
    return null;
  return { category: match[1] as Category, difficulty: match[2] as Difficulty };
}
function normalize(text: string) {
  return text
    .normalize("NFC")
    .replace(/^\uFEFF/, "")
    .trim();
}
export function parseKeywordFile(path: string, raw: string): KeywordEntry[] {
  const inferred = inferPath(path);
  if (!inferred) throw new Error("Invalid keyword file path");
  const seen = new Set<string>();
  const entries: KeywordEntry[] = [];
  const lines = raw.replace(/\r\n?/g, "\n").split("\n");
  for (const [index, line] of lines.entries()) {
    const issue = (message: string) => {
      if (import.meta.env.DEV && !import.meta.env.TEST)
        console.warn(path, index + 1, message);
    };
    const clean = normalize(line);
    if (!clean || clean.startsWith("#")) continue;
    const parts = clean.split("|");
    if (parts.length > 2) {
      issue("Too many separators");
      continue;
    }
    const word = normalize(parts[0]);
    if (!word) {
      issue("Missing word");
      continue;
    }
    const hint = parts[1]?.trim();
    const entryHint = hint ? normalize(hint) : undefined;
    const key = word.normalize("NFC");
    if (seen.has(key)) {
      issue("Duplicate word");
      continue;
    }
    seen.add(key);
    const id = Array.from(
      inferred.category + "/" + inferred.difficulty + "/" + key,
    )
      .reduce(
        (hash, c) => Math.imul(hash ^ c.charCodeAt(0), 16777619) >>> 0,
        2166136261,
      )
      .toString(36);
    entries.push({
      id,
      word,
      ...(entryHint ? { hint: entryHint } : {}),
      ...inferred,
    });
  }
  return entries;
}
