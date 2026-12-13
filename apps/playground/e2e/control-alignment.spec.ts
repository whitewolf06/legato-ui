import { expect, type Locator, test } from "@playwright/test";
import { russianPlaygroundUrl } from "./playground-url";
import { chooseDropdownOption } from "./select-helpers";

async function expectCentered(control: Locator, child: string): Promise<void> {
  await expect(control.locator(child)).toBeVisible();
  const offset = await control.evaluate((element, selector) => {
    const outer = element.getBoundingClientRect();
    const inner = element.querySelector(selector)!.getBoundingClientRect();
    return Math.abs((outer.top + outer.bottom - inner.top - inner.bottom) / 2);
  }, child);
  expect(offset, child + " should be vertically centered").toBeLessThanOrEqual(0.5);
}

for (const [name, field, trigger] of [
  ["WlDatePicker", "date-picker", ".wl-dp__trigger"],
  ["WlAutocomplete", "autocomplete", ".wl-autocomplete__dropdown"]
] as const) {
  test(name + " compact density shrinks the field and keeps input and trigger centered", async ({ page }) => {
    await page.goto(russianPlaygroundUrl("/?view=docs&component=" + name), { waitUntil: "domcontentloaded" });
    const sample = page.locator('[data-docs-example="example-size"]');
    const control = sample.locator(`[data-wl="${field}"]`);
    await expect(control).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    const height = () => control.evaluate((element) => element.getBoundingClientRect().height);
    const initial = await height();
    await chooseDropdownOption(page, sample.getByRole("combobox", { name: "Пример: density", exact: true }), "compact");
    await expect(control).toHaveAttribute("data-density", "compact");
    await expect.poll(height).toBeLessThan(initial);
    await expectCentered(control, "input");
    await expectCentered(control, trigger);
  });
}

test("the tab selection stroke keeps active and inactive labels centered", async ({ page }) => {
  await page.goto(russianPlaygroundUrl("/?view=docs&component=WlTabs"), { waitUntil: "domcontentloaded" });
  const tabs = page.getByTestId("ds-example-preview").getByRole("tab");
  await expect(tabs.first()).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await expectCentered(tabs.first(), ".wl-tab__label");
  await expectCentered(tabs.nth(1), ".wl-tab__label");
});
