import { expect, type Locator, test } from "@playwright/test";
import { getWlContrastRatio } from "../../../packages/ui-kit/src/utils/color";
import { playgroundThemes } from "../src/active-themes";
import { expectInsetFocus } from "./field-focus";

function hex(rgb: string) {
  const channels = /^rgb\((\d+), (\d+), (\d+)\)$/.exec(rgb);
  if (!channels) throw new Error("Expected an opaque swatch indicator, got " + rgb);
  return "#" + channels.slice(1).map((value) => Number(value).toString(16).padStart(2, "0")).join("");
}

async function expectSelected(option: Locator) {
  await expect(option).toHaveAttribute("aria-selected", "true");
  const mark = await option.evaluate((node) => {
    const disk = getComputedStyle(node, "::before");
    const tick = getComputedStyle(node, "::after");
    return {
      disk: disk.content,
      tick: tick.content,
      width: parseFloat(disk.width),
      height: parseFloat(disk.height),
      size: node.clientWidth,
      ink: tick.borderBottomColor,
      surface: disk.backgroundColor,
      stroke: tick.borderBottomWidth
    };
  });
  expect(mark.disk).toBe('""');
  expect(mark.tick).toBe('""');
  expect(mark.stroke).toBe("2px");
  expect(mark.width).toBeGreaterThan(0);
  expect(mark.width).toBeLessThan(mark.size);
  expect(mark.height).toBeLessThan(mark.size);
  expect(getWlContrastRatio(hex(mark.ink), hex(mark.surface))).toBeGreaterThanOrEqual(3);
}

async function expectKeyboardFocus(option: Locator) {
  await expect(option).toBeFocused();
  await expect(option).toHaveCSS("outline-style", "solid");
  await expect(option).toHaveCSS("outline-width", "2px");
  await expect(option).toHaveCSS("outline-offset", "-2px");
  await expect(option).toHaveCSS("box-shadow", /inset/);
}

for (const theme of playgroundThemes) {
  test(`${theme} color selection stays inside a clipped palette and remains distinct from keyboard focus`, async ({ page }) => {
    await page.goto("/?view=docs&component=WlColorPicker&theme=" + theme);
    await expect(page.locator("html")).toHaveAttribute("data-wl-theme", theme);
    const examples = page.locator('[data-input-example="WlColorPicker"]').first();
    for (const size of ["sm", "md"]) {
      const picker = examples.locator(`[data-wl="color-picker"][data-size="${size}"]`).first();
      const field = picker.getByRole("textbox");
      const palette = picker.getByRole("listbox");
      await palette.evaluate((node) => {
        node.style.overflow = "hidden";
        node.style.padding = "0";
        node.style.width = "max-content";
      });
      const first = palette.getByRole("option").first();
      const light = palette.getByRole("option", { name: "#f7f7f8" });
      const dark = palette.getByRole("option", { name: "#22252b" });
      await field.fill("#2563eb");
      await expectInsetFocus(field);
      await expectSelected(first);
      await expect(first).toHaveCSS("box-shadow", "none");
      await expect(first).toHaveCSS("outline-style", "none");
      await field.press("Shift+Tab");
      await expectKeyboardFocus(first);
      await expectSelected(first);
      await first.press("End");
      await expectKeyboardFocus(light);
      await expect(light).toHaveAttribute("aria-selected", "false");
      await expectSelected(first);
      await expect(first).toHaveCSS("box-shadow", "none");
      await light.press("Space");
      await expectSelected(light);
      await expectKeyboardFocus(light);
      await light.press("ArrowLeft");
      await expectKeyboardFocus(dark);
      await dark.press("Enter");
      await expectSelected(dark);
      await expect(field).toHaveValue("#22252b");

      await page.emulateMedia({ forcedColors: "active" });
      await expect(dark).toHaveCSS("background-color", "rgb(34, 37, 43)");
      await expectKeyboardFocus(dark);
      await expectSelected(dark);
      await dark.press("Tab");
      await expect(field).toBeFocused();
      await expect(dark).toHaveCSS("outline-style", "none");
      await expect(dark).toHaveCSS("box-shadow", "none");
      await expectSelected(dark);
      await page.emulateMedia({ forcedColors: "none" });
    }
  });
}
