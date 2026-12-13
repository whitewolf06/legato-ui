import { expect, type Page, test } from "@playwright/test";

async function traverse(page: Page, direction: "Tab" | "Shift+Tab") {
  const seen = new Set<string>();
  // Stop at the settings or footer. A cycle inside a control must fail the test.
  for (let step = 0; step < 150; step++) {
    await page.keyboard.press(direction);
    const sample = await page.evaluate(() => document.activeElement?.closest("[data-case]")?.getAttribute("data-case"));
    if (!sample) return [...seen];
    seen.add(sample);
  }
  throw new Error("Focus did not leave the grid");
}

test("Tab and Shift+Tab reach the same samples with clipped overflow", async ({ page }) => {
  await page.goto("/focus/?layout=clip");
  const end = page.locator("footer button");
  await end.focus();
  const backward = await traverse(page, "Shift+Tab");
  const forward = await traverse(page, "Tab");
  const samples = await page.locator("[data-case]").evaluateAll((nodes) => nodes.map((node) => node.getAttribute("data-case")));
  expect(forward).toEqual(samples);
  expect(backward.reverse()).toEqual(forward);
  await expect(end).toBeFocused();
  await end.press("Enter");
  await expect(page.locator('select[name="theme"]')).toBeFocused();
});

test("the search field keeps focus while a filtered option is toggled", async ({ page }) => {
  await page.goto("/focus/?layout=clip&theme=legato-dark");
  const trigger = page.locator('[data-case="WlMultiSelect"]').getByRole("combobox");
  await trigger.click();
  const search = page.locator(".wl-multiselect-overlay input[role=combobox]");
  await expect(search).toBeFocused();
  await search.fill("Каз");
  const city = page.getByRole("option", { name: "Казань" });
  await expect(city).toHaveAttribute("data-active", "true");
  await expect(city).toHaveCSS("box-shadow", "none");
  await search.press("Enter");
  await expect(search).toBeFocused();
  await expect(city).toHaveAttribute("aria-selected", "true");
  await city.click();
  await expect(city).toHaveAttribute("aria-selected", "false");
  await expect(search).toBeFocused();
  await search.press("Escape");
  await expect(trigger).toBeFocused();
});
