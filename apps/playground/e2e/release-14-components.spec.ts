import { expect, type Page, test } from "@playwright/test";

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
