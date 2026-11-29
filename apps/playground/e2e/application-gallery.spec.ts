import { expect, test } from "@playwright/test";

test("project preview keeps the current theme and restores focus after a backdrop click @cross-browser", async ({ page }) => {
  await page.goto("/ru/docs/recipes/?theme=legato-dark");
  const gallery = page.getByTestId("application-examples");
  const project = gallery.locator('.project-gallery-card[href*="app=dashboard"]');
  await expect(page.locator("#app")).toHaveAttribute("data-v-app", "");
  await expect(gallery.locator(".project-gallery-grid")).toHaveCSS("display", "grid");
  await expect(project).toHaveAttribute("href", /theme=legato-dark/);
  await project.click();

  const preview = gallery.getByRole("dialog", { name: "Кабинет продаж", exact: true });
  await expect(preview).toBeVisible();
  const iframe = preview.locator("iframe");
  const embedded = new URL((await iframe.getAttribute("src"))!, page.url());
  expect(embedded.searchParams.get("embed")).toBe("1");
  expect(embedded.searchParams.get("theme")).toBe("legato-dark");
  await expect(iframe.contentFrame().locator("html")).toHaveAttribute("data-wl-theme", "legato-dark");

  const standalone = preview.getByRole("link", { name: "Открыть отдельно" });
  const destination = new URL((await standalone.getAttribute("href"))!, page.url());
  expect(destination.searchParams.get("theme")).toBe("legato-dark");
  expect(destination.searchParams.has("embed")).toBe(false);

  await page.mouse.click(2, 2);
  await expect(preview).toBeHidden();
  await expect(project).toBeFocused();
});
