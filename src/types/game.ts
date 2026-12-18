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
}
export interface Round {
  config: GameConfig;
  pair: KeywordEntry;
  civilianWord: string;
  imposterWord: string;
  imposterIndexes: number[];
}
export interface GameSummary {
  players: number;
  imposters: number[];
  civilianWord: string;
  category: CategorySelection;
  difficulty: Difficulty;
}
