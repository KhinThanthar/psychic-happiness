import type { CategorySelection, Difficulty, KeywordEntry } from "./keyword";
export type GamePhase =
  | "splash"
  | "setup"
  | "handover"
  | "revealing"
  | "revealed"
  | "concealing"
  | "ready";
export interface GameConfig {
  playerCount: number;
  category: CategorySelection;
  difficulty: Difficulty;
  hints: boolean;
}
export interface Round {
  config: GameConfig;
  keyword: KeywordEntry;
  imposterIndexes: number[];
}
export interface GameSummary {
  players: number;
  imposters: number;
  category: CategorySelection;
  difficulty: Difficulty;
  hints: boolean;
}
