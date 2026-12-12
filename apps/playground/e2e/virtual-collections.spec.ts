import { expect, type Locator, test } from "@playwright/test";

function isInsideScrollport(scrollport: Locator, selector: string) {
  return scrollport.evaluate((viewport, itemSelector) => {
    const item = viewport.querySelector(itemSelector);
    if (!item) return false;
    const top = viewport.getBoundingClientRect().top + viewport.clientTop;
    const bounds = item.getBoundingClientRect();
    return bounds.top >= top - 1 && bounds.bottom <= top + viewport.clientHeight + 1;
  }, selector);
}

test("scrolls a 10000-item list through native scrolling and the exposed index action", async ({ page }) => {
  await page.goto("/en/docs/components/WlVirtualList/");
  const example = page.getByTestId("ds-example-preview");
  const list = example.locator('[data-wl="virtual-list"]');
  await expect(list.getByRole("listitem").first()).toHaveAttribute("aria-posinset", "1");
  await list.evaluate((element) => element.scrollTo({ top: 36 * 200 }));
  await expect(list.locator('[aria-posinset="201"]')).toBeAttached();
  await example.getByRole("button", { name: "Last record" }).click();
  await expect.poll(() => isInsideScrollport(list, '[aria-posinset="10000"]')).toBe(true);
  expect(await list.getByRole("listitem").count()).toBeLessThan(25);
});

test("keeps virtual detail rows fixed and exposes interactive column controls", async ({ page }) => {
  await page.goto("/en/docs/components/WlDataTable/");
  const table = page.locator('[data-docs-example="example-behavior"] [data-wl="data-table"]');
  await expect(table.getByRole("table")).toHaveAttribute("aria-rowcount", "10001");
  await table.getByRole("button", { name: "Expand row 1", exact: true }).click();
  const detail = table.locator(".wl-data-table__expansion-content");
  await expect(detail).toHaveCSS("height", "44px");
  await expect(table.getByRole("table")).toHaveAttribute("aria-rowcount", "10002");
  await table.getByRole("button", { name: "Resize Order column" }).press("ArrowRight");
  await expect(table.getByRole("columnheader", { name: /Order/ })).toHaveCSS("width", "140px");
  await table.getByRole("checkbox", { name: "Show address" }).uncheck();
  await expect(table.getByRole("columnheader", { name: /Address/ })).toHaveCount(0);
  await table.getByRole("button", { name: "Last record" }).click();
  const viewport = table.locator(".wl-data-table__viewport");
  await expect.poll(() => isInsideScrollport(viewport, '[data-row-index="9999"]')).toBe(true);
  expect(await table.locator("[data-row-index]").count()).toBeLessThan(25);
});
