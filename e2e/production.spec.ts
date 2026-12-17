import { expect, test } from "@playwright/test";

test("offline fonts, SVG, card animation and Web Audio", async ({ page, context }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const external: string[] = [];
  page.on("request", request => {
    const url = new URL(request.url());
    if (/^https?:$/.test(url.protocol) && url.hostname !== "127.0.0.1")
      external.push(url.href);
  });
  await page.addInitScript(() => {
    const start = OscillatorNode.prototype.start;
    OscillatorNode.prototype.start = function (when) {
      start.call(this, when);
      document.documentElement.dataset.tone = "started";
    };
  });
  await page.goto("/");
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await context.setOffline(true);
  await page.reload();
  for (const [family, sample] of [["Cinzel", "A"], ["Inter", "A"], ["Noto Sans Myanmar", "က"]]) {
    expect(await page.evaluate(async ([name, text]) =>
      (await document.fonts.load('600 20px "' + name + '"', text)).length,
      [family, sample])).toBeGreaterThan(0);
  }
  await page.getByLabel("Open settings").click();
  await page.getByRole("switch", { name: "Sound effects" }).click();
  await page.getByText("Apply Theme").click();
  await page.getByText("BEGIN GAME").click();
  await expect(page.locator("html")).toHaveAttribute("data-tone", "started");
  await expect(page.locator(".keyhole-art svg")).toBeVisible();
  await page.locator(".reveal-button").click();
  await expect(page.locator(".card-inner")).toHaveCSS("transition-duration", "0.7s");
  await expect(page.locator(".reveal-button")).toContainText("HIDE");
  expect(await page.locator(".card-inner").evaluate(el =>
    new DOMMatrix(getComputedStyle(el).transform).m11)).toBeCloseTo(-1, 2);
  expect(external).toEqual([]);
});
