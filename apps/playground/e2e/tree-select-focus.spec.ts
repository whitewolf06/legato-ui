import { expect, test } from "@playwright/test";

test("keeps TreeSelect hover, selection and keyboard focus distinguishable", async ({ page }) => {
  await page.goto("/en/docs/components/WlTreeSelect/");
  const trigger = page.getByTestId("ds-example-preview").getByRole("button", { name: "Destination folder", exact: true });
  await trigger.press("ArrowDown");

  const tree = page.getByRole("tree");
  const materials = tree.getByRole("treeitem", { name: "Materials", exact: true });
  await expect(materials).toBeFocused();
  await materials.press("ArrowRight");
  await materials.press("ArrowRight");

  const design = tree.getByRole("treeitem", { name: "Design", exact: true });
  await expect(design).toBeFocused();
  await expect(design).toHaveAttribute("aria-selected", "true");
  await expect(design).toHaveCSS("outline-style", "solid");
  await expect(design.locator("[data-icon='check']")).toBeVisible();

  const selectedFill = await design.evaluate((row) => getComputedStyle(row).backgroundColor);
  const normalFill = await materials.evaluate((row) => getComputedStyle(row).backgroundColor);
  await materials.hover();
  await expect(materials).toHaveAttribute("aria-selected", "false");
  await expect(materials).not.toHaveCSS("background-color", normalFill);
  await expect(materials).not.toHaveCSS("background-color", selectedFill);
  await expect(design).toHaveCSS("outline-style", "solid");

  const brief = tree.getByRole("treeitem", { name: "Brief", exact: true });
  await design.press("ArrowDown");
  await expect(brief).toBeFocused();
  await expect(brief).toHaveCSS("outline-style", "solid");
  await expect(design).toHaveCSS("outline-style", "none");
  await expect(design).toHaveCSS("background-color", selectedFill);

  await brief.press("Escape");
  await expect(tree).toBeHidden();
  await expect(trigger).toBeFocused();
});
