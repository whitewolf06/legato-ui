import { expect, test } from "@playwright/test";
import { wlManifest } from "../../../../packages/ui-kit/src/manifest";

test("the catalog loads each manifest example once and filters the live previews", async ({ page }) => {
  await page.goto("/qa/catalog.html?theme=graphite&size=sm&density=compact");
  const cards = page.locator("[data-example]");
  const pager = page.getByRole("combobox", { name: "Страница каталога" });
  await expect(cards.first()).toBeVisible();
  const names = wlManifest.map((item) => item.name).sort((a, b) => a.localeCompare(b, "en"));
  const perPage = await cards.count();
  const pages = Math.ceil(names.length / perPage);
  await expect(pager.locator("option")).toHaveCount(pages);
  for (let index = 0; index < pages; index++) {
    await pager.selectOption(String(index));
    const expected = names.slice(index * perPage, (index + 1) * perPage);
    await expect(cards.locator(".catalog-caption h3")).toHaveText(expected);
    await expect(page.locator("[data-example-pending]")).toHaveCount(0);
    await expect(page.locator("[data-example-error]")).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1);
  }

  const search = page.getByRole("searchbox");
  await search.fill("wlmeter");
  await expect(cards).toHaveCount(1);
  await expect(cards.locator('[data-wl="meter"]').first()).toBeVisible();
  await search.clear();
  await page.getByRole("combobox", { name: "Категория" }).selectOption("inputs");
  const inputs = wlManifest.filter((item) => item.category === "inputs");
  await expect(page.getByRole("status").first()).toHaveText(`Найдено ${inputs.length} из ${names.length}`);
  await expect(pager).toHaveValue("0");
  await page.getByRole("combobox", { name: "Размер" }).selectOption("md");
  await page.getByRole("combobox", { name: "Плотность" }).selectOption("default");
  await page.getByRole("combobox", { name: "Тема" }).selectOption("white");
  await expect(page.locator("html")).toHaveAttribute("data-wl-theme", "white");
  await page.reload();
  await expect(page.getByRole("combobox", { name: "Категория" })).toHaveValue("inputs");
  await expect(page.getByRole("combobox", { name: "Размер" })).toHaveValue("md");
  await page.locator(".catalog-return").click();
  await expect(page.locator(".review-demo")).toHaveAttribute("data-example", "layout");
  await expect(page.locator("html")).toHaveAttribute("data-wl-theme", "white");
});
