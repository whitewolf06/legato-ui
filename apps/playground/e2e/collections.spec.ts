import { expect, type Page, test } from "@playwright/test";

async function example(page: Page, name: string) {
  await page.goto("/en/docs/components/" + name + "/");
  return page.getByTestId("ds-example-preview");
}

test("renders semantic list entries and keyboard shortcuts", async ({ page }) => {
  const list = await example(page, "WlList");
  await expect(list.getByRole("listitem")).toHaveCount(2);
  await expect(list.getByRole("listitem").first()).toHaveCSS("list-style-type", "decimal");
  const keys = await example(page, "WlKbd");
  await expect(keys.locator('kbd[data-wl="kbd"]')).toContainText("Ctrl");
});

test("moves focus to the skip target and reveals focusable help", async ({ page }) => {
  const skip = await example(page, "WlSkipLink");
  const link = skip.locator('[data-wl="skip-link"]');
  await link.focus();
  await link.press("Enter");
  await expect(skip.getByRole("heading")).toBeFocused();
  const hidden = await example(page, "WlVisuallyHidden");
  const help = hidden.getByRole("link");
  await help.focus();
  await expect(help).toBeFocused();
  await expect(hidden.locator('[data-wl="visually-hidden"]')).toHaveCSS("clip-path", "none");
});

test("changes the reference time while keeping a machine-readable timestamp", async ({ page }) => {
  const stage = await example(page, "WlRelativeTime");
  const time = stage.locator("time");
  await expect(time).toHaveAttribute("datetime", "2026-01-01T11:00:00.000Z");
  await stage.getByRole("button", { name: "One hour earlier" }).click();
  await expect(time).toHaveAttribute("datetime", "2026-01-01T10:00:00.000Z");
});

test("resizes a panel by keyboard and pointer within its bounds", async ({ page }) => {
  const stage = await example(page, "WlSplitter");
  const bar = stage.getByRole("separator");
  await bar.press("Home");
  await expect(bar).toHaveAttribute("aria-valuenow", "10");
  await bar.press("End");
  await expect(bar).toHaveAttribute("aria-valuenow", "90");
  await bar.scrollIntoViewIfNeeded();
  const bounds = (await bar.boundingBox())!;
  const y = bounds.y + bounds.height / 2;
  await page.mouse.move(bounds.x + bounds.width / 2, y);
  await page.mouse.down();
  await page.mouse.move(bounds.x - 40, y);
  await page.mouse.up();
  await expect(bar).not.toHaveAttribute("aria-valuenow", "90");
});

test("clears the combined local form value", async ({ page }) => {
  const stage = await example(page, "WlDateTimePicker");
  const submitted = stage.locator('input[name="meeting"]');
  await expect(submitted).toHaveValue("2026-08-12T10:30:00");
  await stage.getByRole("button", { name: "Clear", exact: true }).click();
  await expect(submitted).toHaveCount(0);
  await expect(stage.locator("output")).toBeEmpty();
});

test("keeps the selected child when collapsing a virtual tree from the keyboard", async ({ page }) => {
  const stage = await example(page, "WlTreeTable");
  const grid = stage.getByRole("treegrid");
  const root = grid.locator('[data-row-index="0"]');
  const first = grid.locator('[data-row-index="1"]');
  await root.press("ArrowRight");
  await expect(first).toBeFocused();
  await expect(first).toHaveAttribute("aria-selected", "true");
  await first.press("ArrowLeft");
  await root.press("ArrowLeft");
  await expect(first).toHaveCount(0);
  await root.press("ArrowRight");
  await expect(first).toHaveAttribute("aria-selected", "true");
  await root.press("End");
  await expect(grid.locator('[data-row-index="100"]')).toBeFocused();
  expect(await grid.locator("[data-row-index]").count()).toBeLessThan(25);
});
