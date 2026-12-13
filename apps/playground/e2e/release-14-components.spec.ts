import { expect, type Page, test } from "@playwright/test";
import { expectInsetFocus } from "./field-focus";

async function openExample(page: Page, baseURL: string | undefined, name: string) {
  const url = new URL(baseURL ?? "http://127.0.0.1:4173/");
  url.searchParams.set("view", "docs");
  url.searchParams.set("component", name);
  await page.goto(url.href);
  return page.getByTestId("ds-explorer");
}

test("submits one OTP field without dropping leading zeros @cross-browser", async ({ page, baseURL }) => {
  const example = await openExample(page, baseURL, "WlInputOtp");
  const input = example.getByRole("textbox", { name: "Verification code" });
  await expect(input).toHaveAttribute("autocomplete", "one-time-code");
  await input.fill("003247");
  await expect(example.locator(".wl-input-otp__cell")).toHaveText(["0", "0", "3", "2", "4", "7"]);
  await example.getByRole("button", { name: "Send code" }).click();
  await expect(example.locator("output")).toHaveText("003247");
});

test("shows OTP focus only on the current digit and preserves trailing digits on edit @cross-browser", async ({ page, baseURL }) => {
  const example = await openExample(page, baseURL, "WlInputOtp");
  const otp = example.locator('[data-wl="input-otp"]');
  const input = otp.getByRole("textbox", { name: "Verification code" });
  const cells = otp.locator(".wl-input-otp__cell");
  await input.fill("112312");
  await input.press("Home");
  await expect(input).toBeFocused();
  await expect(input).toHaveCSS("outline-style", "none");
  await expectInsetFocus(cells.first());
  await expect(cells.nth(1)).toHaveCSS("box-shadow", "none");
  const bounds = await otp.boundingBox();
  const last = await cells.last().boundingBox();
  expect(Math.abs(bounds!.x + bounds!.width - last!.x - last!.width)).toBeLessThan(1);

  const third = await cells.nth(2).boundingBox();
  await page.mouse.click(third!.x + third!.width / 2, third!.y + third!.height / 2);
  await input.press("9");
  await expect(input).toHaveValue("119312");
  await expect(cells.nth(3)).toHaveAttribute("data-caret", "true");
});

test("moves into the accepted step and keeps application validation in control @cross-browser", async ({ page, baseURL }) => {
  const example = await openExample(page, baseURL, "WlStepper");
  const next = example.getByRole("button", { name: "Next", exact: true });
  await expect(next).toBeDisabled();
  await example.getByRole("textbox", { name: "Workspace name" }).fill("Legato");
  await next.click();
  const panel = example.getByRole("region", { name: "Review" });
  await expect(panel).toBeFocused();
  await expect(panel).toHaveText("Legato");
});

test("opens a navigation group with the keyboard and restores its focus @cross-browser", async ({ page, baseURL }) => {
  const example = await openExample(page, baseURL, "WlNavigationMenu");
  const group = example.locator("summary").filter({ hasText: "Reference links" });
  await group.press("Enter");
  const link = example.getByRole("link", { name: /Vue/ });
  await expect(link).toBeVisible();
  await link.press("Escape");
  await expect(group).toBeFocused();
  await expect(link).toBeHidden();
});

test("moves between tree nodes and restores focus when dismissal wins @cross-browser", async ({ page, baseURL }) => {
  const example = await openExample(page, baseURL, "WlTreeSelect");
  const trigger = example.getByRole("button", { name: "Destination folder" });
  await trigger.press("ArrowDown");
  const tree = page.getByRole("tree");
  const materials = tree.getByRole("treeitem", { name: "Materials" });
  await expect(materials).toBeFocused();
  await materials.press("ArrowRight");
  await materials.press("ArrowRight");
  const design = tree.getByRole("treeitem", { name: "Design" });
  await expect(design).toBeFocused();
  await expect(design).toHaveAttribute("aria-selected", "true");
  await design.press("Escape");
  await expect(tree).toBeHidden();
  await expect(trigger).toBeFocused();
});
