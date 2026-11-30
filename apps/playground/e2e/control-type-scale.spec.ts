import { expect, test } from "@playwright/test";

test("opt-in typography preserves size order and local component overrides @cross-browser", async ({ page }) => {
  await page.goto("/e2e.html?select-typography");
  await expect(page.getByTestId("select-typography-fixture")).toBeVisible();
  const measurements = await page.evaluate(() => {
    const container = document.createElement("section");
    container.style.setProperty("--wl-type-control-size", "18px");
    container.style.setProperty("--wl-type-small-size", "24px");
    const controls = ["btn", "input", "select", "multiselect"].map((family) => {
      const sizes = family === "btn" ? ["xs", "sm", "md", "lg"] : ["sm", "md", "lg"];
      return sizes.map((size) => {
        const node = document.createElement(family === "btn" ? "button" : "div");
        node.className = "wl-" + family + (size === "md" ? "" : " wl-" + family + "--" + size);
        container.append(node);
        return node;
      });
    });
    document.body.append(container);
    const readSizes = () => controls.map((nodes) => nodes.map((node) => parseFloat(getComputedStyle(node).fontSize)));
    const defaults = readSizes();
    container.classList.add("wl-type-scale");
    const scaled = readSizes();
    controls[0]![2]!.style.setProperty("--wl-btn-font-size", "20px");
    controls[1]![1]!.style.setProperty("--wl-input-font-size", "20px");
    controls[2]![0]!.style.setProperty("--wl-select-sm-font-size", "16px");
    controls[3]![2]!.style.setProperty("--wl-select-lg-font-size", "22px");
    const overridden = readSizes();
    container.remove();
    return { defaults, scaled, overridden };
  });
  expect(measurements.defaults).toEqual([[12, 13, 13.5, 14.5], ...Array.from({ length: 3 }, () => [12.5, 13.5, 14.5])]);
  expect(measurements.scaled[0]![0]).toBeLessThanOrEqual(measurements.scaled[0]![1]!);
  for (const sizes of measurements.scaled) {
    expect(sizes.at(-3)).toBeCloseTo(17.82, 2);
    expect(sizes.at(-2)).toBe(18);
    expect(sizes.at(-1)).toBeCloseTo(18 * 14.5 / 13.5, 2);
  }
  expect([
    measurements.overridden[0]![2], measurements.overridden[1]![1],
    measurements.overridden[2]![0], measurements.overridden[3]![2]
  ]).toEqual([20, 20, 16, 22]);
});
