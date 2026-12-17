export type Category = "food" | "city" | "place" | "job" | "thing" | "animal";
export type CategorySelection = Category | "random";
export type Difficulty = "easy" | "medium" | "hard";
export interface KeywordEntry {
  id: string;
  word: string;
  hint?: string;
  category: Category;
  difficulty: Difficulty;
}
