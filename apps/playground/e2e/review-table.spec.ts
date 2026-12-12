import { expect, test } from "@playwright/test";

test("table headers sort with Enter/Space and row selection exposes mixed state", { tag: "@cross-browser" }, async ({ page }) => {
  await page.goto("/?view=docs&component=WlTable&lang=en&theme=legato");
  const example = page.locator('[data-table-example="WlTable"]');
  const table = example.locator("table").first();
  const sort = table.getByRole("columnheader", { name: /Hours/ }).getByRole("button");
  await expect(sort).toHaveAttribute("aria-label", "Hours: sort ascending");
  await sort.focus();
  await sort.press("Enter");
  await expect(table.getByRole("columnheader", { name: /Hours/ })).toHaveAttribute("aria-sort", "ascending");
  await expect(table.locator("tbody tr").first().locator("td").last()).toHaveAccessibleName("3");
  await sort.press("Space");
  await expect(table.getByRole("columnheader", { name: /Hours/ })).toHaveAttribute("aria-sort", "descending");
  await expect(table.locator("tbody tr").first().locator("td").last()).toHaveAccessibleName("8");
  const all = table.getByRole("checkbox", { name: "Select all rows", exact: true });
  const row = table.getByRole("checkbox", { name: "Select row 1", exact: true });
  await row.focus();
  await row.press("Space");
  await expect(row).toBeChecked();
  await expect(all).toHaveJSProperty("indeterminate", true);
  await all.focus();
  await all.press("Space");
  await expect(all).toBeChecked();
  await expect(all).toHaveJSProperty("indeterminate", false);
});

test("a narrow panel stacks table cells without losing keyboard controls or duplicating slots", { tag: "@cross-browser" }, async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.goto("/?view=docs&component=WlTable&lang=en&theme=legato");
  const example = page.locator('[data-table-example="WlTable"]');
  const panel = example.locator(".showcase-table-panel");
  const table = panel.getByRole("table");
  const narrow = example.getByRole("button", { name: "Narrow panel" });
  const sort = table.getByRole("columnheader", { name: /Hours/ }).getByRole("button");
  await expect(table.locator(".wl-table__stack-label")).toHaveCount(0);
  await narrow.click();
  await expect(table.locator(".wl-table__stack-label")).toHaveCount(6);
  await expect(table.locator("tbody button")).toHaveCount(2);
  await expect(table.getByRole("columnheader", { name: "Status" })).toHaveCount(1);
  await expect(table.getByRole("checkbox", { name: "Select all rows" })).toBeVisible();
  await expect(sort).toBeVisible();
  await sort.press("Enter");
  await expect(table.getByRole("columnheader", { name: /Hours/ })).toHaveAttribute("aria-sort", "ascending");
  const row = table.getByRole("checkbox", { name: "Select row 1", exact: true });
  await row.press("Space");
  await expect(row).toBeChecked();
  expect(await panel.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  await panel.evaluate((el) => {
    el.style.maxInlineSize = "none";
  });
  await expect(table.locator(".wl-table__stack-label")).toHaveCount(0);
  await expect(row).toBeFocused();
  await expect(row).toBeChecked();
});
