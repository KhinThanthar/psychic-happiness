export type Texture = "velvet" | "paper" | "grain" | "artdeco" | "solid";
export type Emblem = "keyhole" | "mask" | "eye" | "diamond" | "crown";
export interface ThemeConfig {
  preset: string;
  background: string;
  surface: string;
  accent: string;
  text: string;
  cardBorder: string;
  radius: number;
  texture: Texture;
  emblem: Emblem;
  animation: string;
  sound: boolean;
  haptic: boolean;
}
