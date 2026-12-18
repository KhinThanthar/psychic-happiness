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
for (const n of [8, 3])
  test("private word cards for " + n, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    if (n === 8) await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    if (n === 3) await page.getByText("Skip").click();

    for (let i = 0; i < Math.abs(5 - n); i++)
      await page
        .getByLabel(n === 8 ? "Increase players" : "Decrease players")
        .click();
    await expect(page.getByRole("switch")).toHaveCount(0);
    await page.getByText("Hard", { exact: true }).click();
    await page.getByText("Job", { exact: true }).click();
    await page.getByText("BEGIN GAME").click();
    const counts = new Map<string, number>();
    for (let i = 1; i <= n; i++) {
      await expect(page.locator(".card-header")).toContainText("PLAYER 0" + i);
      await expect(page.locator(".card-front")).toHaveCount(0);
      await expect(page.locator("body")).not.toContainText(/[\u1000-\u109f]/);
      if (i === 1)
        await page.screenshot({
          path: "screenshots/back-" + n + ".png",
          animations: "disabled",
        });
      await page.locator(".secret-card").evaluate((b) => {
        (b as HTMLButtonElement).click();
        (b as HTMLButtonElement).click();
      });
      await expect(page.locator(".reveal-button")).toContainText("HIDE");
      const front = page.locator(".card-front");
      await expect(front).toHaveClass("card-face card-front");
      await expect(front).toContainText("YOUR SECRET WORD");
      await expect(page.locator("body")).not.toContainText(/civilian|imposter/i);
      const word = await front.locator(".secret-word").innerText();
      expect(word).toMatch(/\p{Script=Myanmar}/u);
      const content = await page.locator("body").textContent();
      expect(content?.replaceAll(word, "")).not.toMatch(/\p{Script=Myanmar}/u);
      counts.set(word, (counts.get(word) ?? 0) + 1);
      if (i === 1) await page.screenshot({ path: "screenshots/word-" + n + ".png" });
      await page.locator(".reveal-button").click();
    }
    expect([...counts.values()].sort()).toEqual(n === 8 ? [2, 6] : [1, 2]);
    await expect(page.locator(".ready")).toBeVisible();
    await expect(page.getByText("NEW GAME", { exact: true })).toHaveCount(0);
    await expect(page.getByText("REVEAL THE IMPOSTER", { exact: true })).toBeVisible();
    expect(await page.locator("body").innerText()).not.toMatch(
      /[\u1000-\u109f]/,
    );
    expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toMatch(
      /[\u1000-\u109f]/,
    );
    await page.getByText("REVEAL THE IMPOSTER", { exact: true }).click();
    await expect(page.locator(".imposter-reveal")).toBeVisible();
    await expect(page.locator(".imposter-reveal")).toContainText("PLAYER 0");
    await expect(page.getByText("NEW GAME", { exact: true })).toBeVisible();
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
