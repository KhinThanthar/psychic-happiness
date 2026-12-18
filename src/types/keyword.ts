export type Category = "food" | "city" | "place" | "job" | "thing" | "animal";
export type CategorySelection = Category | "random";
export type Difficulty = "easy" | "medium" | "hard";
export interface KeywordEntry {
  id: string;
  word1: string;
  word2: string;
  category: Category;
  difficulty: Difficulty;
}
