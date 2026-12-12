import { expect, test } from "@playwright/test";
import { russianPlaygroundUrl } from "./playground-url";

test("meter labels thresholds, handles zero and omits unavailable readings", async ({ page, baseURL }) => {
  const url = new URL("/?view=docs&component=WlMeter", baseURL);
  await page.goto(russianPlaygroundUrl(url.href));
  const stage = page.locator(".docs-content .docs-example-stage").first();
  const meter = stage.getByRole("meter", { name: "Занято на диске" });
  await expect(meter).toHaveAttribute("aria-valuenow", "68");
  await stage.getByRole("slider").press("End");
  await expect(meter).toHaveAttribute("aria-valuetext", /Освободите место/);
  await stage.getByRole("slider").press("Home");
  await expect(meter).toHaveAttribute("aria-valuenow", "0");
  await stage.getByRole("checkbox", { name: "Скрыть показание" }).check();
  await expect(meter).toHaveCount(0);
  await expect(stage.getByText("Нет данных", { exact: true })).toBeVisible();
});
