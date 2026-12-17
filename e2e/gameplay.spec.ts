import { test, expect } from "@playwright/test";
for (const [width, height] of [
  [320, 568],
  [375, 667],
  [390, 844],
  [430, 932],
  [768, 1024],
  [1440, 900],
  [844, 390],
]) {
  test("layout " + width, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await page.getByText("Skip").click();
    await expect(page.locator(".setup")).toBeVisible();
    await page.waitForTimeout(600);
    await page.screenshot({
      path: "screenshots/setup-" + width + ".png",
      fullPage: true,
    });
    expect(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth <= innerWidth &&
          [...document.querySelectorAll(".setup button")].every(
            (b) => b.getBoundingClientRect().right <= innerWidth,
          ),
      ),
    ).toBe(true);
  });
}
for (const hints of [true, false])
  test("private round hints " + hints, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    if (hints) await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    if (!hints) await page.getByText("Skip").click();
    const n = hints ? 8 : 3;
    for (let i = 0; i < Math.abs(5 - n); i++)
      await page
        .getByLabel(hints ? "Increase players" : "Decrease players")
        .click();
    if (hints) await page.getByRole("switch").click();
    await page.getByText("Hard", { exact: true }).click();
    await page.getByText("Job", { exact: true }).click();
    await page.getByText("BEGIN GAME").click();
    const words = [],
      clues = [];
    for (let i = 1; i <= n; i++) {
      await expect(page.locator(".card-header")).toContainText("PLAYER 0" + i);
      await expect(page.locator(".card-front")).toHaveCount(0);
      if (i === 1)
        await page.screenshot({
          path: "screenshots/back-" + hints + ".png",
          animations: "disabled",
        });
      await page.locator(".secret-card").evaluate((b) => {
        (b as HTMLButtonElement).click();
        (b as HTMLButtonElement).click();
      });
      await expect(page.locator(".reveal-button")).toContainText("HIDE");
      if (await page.locator(".civilian").count()) {
        words.push(await page.locator(".secret-word").innerText());
        await expect(page.locator(".hint")).toHaveCount(0);
      } else {
        await expect(page.locator(".secret-word")).toHaveCount(0);
        await expect(page.locator(".hint")).toHaveCount(hints ? 1 : 0);
        clues.push(hints ? await page.locator(".hint strong").innerText() : "");
      }
      await page.screenshot({
        path:
          "screenshots/" +
          (await page.locator("h2").innerText()) +
          "-" +
          hints +
          ".png",
      });
      await page.locator(".reveal-button").click();
    }
    expect(clues).toHaveLength(hints ? 2 : 1);
    expect(new Set(words).size).toBe(1);
    expect(new Set(clues).size).toBe(1);
    await expect(page.locator(".ready")).toBeVisible();
    expect(await page.locator("body").innerText()).not.toMatch(
      /[\u1000-\u109f]/,
    );
    expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toMatch(
      /[\u1000-\u109f]/,
    );
    await page.getByText("NEW GAME").click();
    await expect(page.locator(".setup")).toBeVisible();
  });
test("custom theme and offline preferences", async ({ page, context }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.getByText("Food", { exact: true }).click();
  await page.getByLabel("Open settings").click();
  for (const preset of await page.locator(".preset-grid button").all()) {
    await preset.click();
    await expect(preset).toHaveClass("selected");
  }
  await page.getByLabel("Accent").fill("#743011");
  await page.getByLabel("Emblem").selectOption("eye");
  await page.getByText("Apply Theme").click();
  await context.setOffline(true);
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Food", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.getByLabel("Open settings").click();
  await expect(page.getByLabel("Accent")).toHaveValue("#743011");
  await expect(page.getByLabel("Emblem")).toHaveValue("eye");
  await page.keyboard.press("Escape");
  await page.getByText("BEGIN GAME").click();
  await page.locator(".reveal-button").click();
  await expect(page.locator(".reveal-button")).toContainText("HIDE");
});
test("conceals on tab hide and abandons on refresh", async ({ page }) => {
  await page.goto("/");
  await page.getByText("Skip").click();
  await page.getByText("BEGIN GAME").click();
  await page.locator(".reveal-button").click();
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", {
      value: true,
      configurable: true,
    });
    document.dispatchEvent(new Event("visibilitychange"));
    Reflect.deleteProperty(document, "hidden");
  });
  await page.waitForTimeout(780);
  await expect(page.locator(".card-front")).toHaveCount(0);
  await expect(page.locator(".card-header")).toContainText("PLAYER 01");
  await page.locator(".reveal-button").click();
  await expect(page.locator(".reveal-button")).toContainText("HIDE");
  await page.reload();
  await expect(page.locator(".setup")).toBeVisible();
  await expect(page.locator(".card-front")).toHaveCount(0);
});
