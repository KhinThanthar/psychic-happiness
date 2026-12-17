import type { ThemeConfig } from "../types/theme";
export const themes: Record<string, ThemeConfig> = {
  emerald: {
    preset: "Emerald & Gold",
    background: "#0B1712",
    surface: "#254438",
    accent: "#C4A66A",
    text: "#EADFC5",
    cardBorder: "#D8B977",
    radius: 8,
    texture: "velvet",
    emblem: "keyhole",
    animation: "cinematic",
    sound: false,
    haptic: false,
  },
  obsidian: {
    preset: "Obsidian & Gold",
    background: "#0D0D0D",
    surface: "#222222",
    accent: "#D4AF37",
    text: "#F1E7CE",
    cardBorder: "#D4AF37",
    radius: 8,
    texture: "grain",
    emblem: "diamond",
    animation: "cinematic",
    sound: false,
    haptic: false,
  },
  burgundy: {
    preset: "Burgundy & Brass",
    background: "#210F16",
    surface: "#48242E",
    accent: "#C6A15B",
    text: "#F1DFC7",
    cardBorder: "#C6A15B",
    radius: 8,
    texture: "paper",
    emblem: "mask",
    animation: "cinematic",
    sound: false,
    haptic: false,
  },
  midnight: {
    preset: "Midnight & Silver",
    background: "#0C1424",
    surface: "#1E2C43",
    accent: "#C0C7D1",
    text: "#EEF1F5",
    cardBorder: "#C0C7D1",
    radius: 8,
    texture: "artdeco",
    emblem: "eye",
    animation: "cinematic",
    sound: false,
    haptic: false,
  },
  ivory: {
    preset: "Ivory & Antique Gold",
    background: "#F1E9D8",
    surface: "#E5D7BD",
    accent: "#80602F",
    text: "#241E16",
    cardBorder: "#80602F",
    radius: 8,
    texture: "paper",
    emblem: "crown",
    animation: "cinematic",
    sound: false,
    haptic: false,
  },
};
export const defaultTheme = themes.emerald;
export function validTheme(value: ThemeConfig) {
  if (
    !value ||
    ![
      value.background,
      value.surface,
      value.accent,
      value.text,
      value.cardBorder,
    ].every((c) => /^#[a-f0-9]{6}$/i.test(c)) ||
    !Number.isInteger(value.radius) ||
    value.radius < 0 ||
    value.radius > 16 ||
    !["solid", "paper", "velvet", "artdeco", "grain"].includes(value.texture) ||
    !["keyhole", "eye", "diamond", "crown", "mask"].includes(value.emblem) ||
    !["cinematic", "subtle", "off"].includes(value.animation) ||
    typeof value.haptic !== "boolean" ||
    typeof value.sound !== "boolean"
  )
    return defaultTheme;
  return value;
}
