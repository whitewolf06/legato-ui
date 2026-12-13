import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";

const { version } = JSON.parse(readFileSync(
  new URL("../../../../packages/ui-kit/package.json", import.meta.url), "utf8"
)) as { version: string };

test("review restores this version's notes, keeps edits and exports all verdicts", async ({ page }) => {
  const key = `legato-ui:review:${version}:v1`;
  await page.addInitScript((storageKey) => {
    if (localStorage.getItem(storageKey)) return;
    localStorage.setItem(storageKey, JSON.stringify({
      theme: "graphite", section: "meter", answers: { thresholds: { verdict: "later", note: "Review threshold" } }
    }));
  }, key);
  await page.goto("/qa/");
  const meter = page.locator('[data-check="thresholds"]');
  const progress = page.getByRole("progressbar", { name: "Отмечено проверок" });
  await expect(progress).toHaveAttribute("value", "1");
  await expect(meter.locator("textarea")).toHaveValue("Review threshold");
  await expect(page.locator("html")).toHaveAttribute("data-wl-theme", "graphite");
  await meter.locator('[data-state="issue"]').click();
  await meter.locator("textarea").fill("Verify at 90%");
  await page.locator('[data-check="bounds"] [data-state="pass"]').click();
  await page.locator('[data-check="missing"] [data-state="later"]').click();
  await page.reload();
  await expect(progress).toHaveAttribute("value", "3");
  await expect(meter.locator("textarea")).toHaveValue("Verify at 90%");
  const total = Number(await progress.getAttribute("max"));
  const pending = page.waitForEvent("download");
  await page.getByRole("button", { name: "Скачать JSON" }).click();
  const download = await pending;
  expect(download.suggestedFilename()).toContain(`legato-ui-${version}-`);
  const data = JSON.parse(readFileSync(await download.path(), "utf8"));
  expect(data.version).toBe(version);
  expect(data.summary).toEqual({ total, unmarked: total - 3, pass: 1, issue: 1, later: 1 });
  expect(data.sections[0].checks).toContainEqual(expect.objectContaining({
    id: "thresholds", verdict: "issue", note: "Verify at 90%", theme: "graphite"
  }));
});

test("review navigation reaches every check and forwards the theme to each stand", async ({ page }) => {
  await page.goto("/qa/");
  await page.locator(".review-picker select").selectOption("legato-dark");
  const mobile = page.locator(".review-mobile-nav");
  const sections = await mobile.locator("option").evaluateAll((options) => options.map((item) => item.getAttribute("value")!));
  const checks = new Set<string>();
  for (const id of sections) {
    if (await mobile.isVisible()) await mobile.selectOption(id);
    else await page.locator(`.review-nav a[href="#${id}"]`).click();
    await expect(page.locator(".review-demo")).toHaveAttribute("data-example", id);
    const ids = await page.locator("[data-check]").evaluateAll((nodes) => nodes.map((node) => node.getAttribute("data-check")!));
    for (const check of ids) checks.add(check);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), id).toBeLessThanOrEqual(1);
  }
  expect(checks.size).toBe(Number(await page.locator(".review-side progress").getAttribute("max")));
  await page.goto("/qa/?theme=legato-dark#layout");
  for (const path of ["/focus/", "/qa/type.html", "/qa/catalog.html"]) {
    await expect(page.locator(`.review-tool[href="${path}?theme=legato-dark"]`)).toBeVisible();
  }
});
