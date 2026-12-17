import { describe, it, expect, beforeEach } from "vitest";
import { loadJson, saveJson } from "../utils/storage";
beforeEach(() => {
  Object.defineProperty(globalThis, "localStorage", {
    value: {
      value: "",
      getItem() {
        return this.value || null;
      },
      setItem(_k: string, v: string) {
        this.value = v;
      },
      removeItem() {
        this.value = "";
      },
    },
    configurable: true,
  });
});
describe("preferences", () => {
  it("persists and restores preferences", () => {
    saveJson("prefs", {
      playerCount: 12,
      category: "animal",
      difficulty: "medium",
      hints: true,
    });
    expect(
      loadJson("prefs", {
        playerCount: 5,
        category: "random",
        difficulty: "easy",
        hints: false,
      }).playerCount,
    ).toBe(12);
  });
  it("falls back from corrupted data", () => {
    localStorage.setItem("prefs", "{bad");
    expect(
      loadJson("prefs", {
        playerCount: 5,
        category: "random",
        difficulty: "easy",
        hints: false,
      }).category,
    ).toBe("random");
  });
});
import { defaultTheme, validTheme, themes } from "../themes/themeConfig";
it("validates saved theme colors, motion and toggle values", () => {
  expect(validTheme({ ...themes.ivory, background: "wrong" })).toEqual(
    defaultTheme,
  );
  expect(validTheme({ ...themes.midnight, animation: "unknown" })).toEqual(
    defaultTheme,
  );
  expect(validTheme(themes.ivory)).toEqual(themes.ivory);
});
