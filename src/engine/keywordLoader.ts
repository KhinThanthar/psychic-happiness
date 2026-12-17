import type { KeywordEntry } from "../types/keyword";
import { parseKeywordFile } from "./keywordParser";

const keywordFiles = import.meta.glob<string>("/src/data/keywords/**/*.txt", {
  query: "?raw",
  import: "default",
  eager: true,
});
export const keywordDatabase: KeywordEntry[] = Object.entries(
  keywordFiles,
).flatMap(([path, raw]) => {
  try {
    return parseKeywordFile(path, raw);
  } catch {
    console.warn("Keyword file skipped");
    return [];
  }
});
