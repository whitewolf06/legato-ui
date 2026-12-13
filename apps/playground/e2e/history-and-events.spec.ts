import { expect, type Locator, type Page, test } from "@playwright/test";
import { chooseDropdownOption } from "./select-helpers";

async function openRecipe(page: Page, id: "HistoryChart" | "EventLog") {
  const url = id === "HistoryChart" ? "/ru/docs/recipes/?theme=legato" : "/docs/recipes/?theme=legato-dark";
  await page.goto(url);
  await expect(page.locator("#app")).toHaveAttribute("data-v-app", "");
  await page.getByTestId("ds-recipes").locator(`button[data-recipe="${id}"]`).click();
  const preview = page.getByTestId("ds-recipe-preview");
  await expect(preview).toHaveAttribute("data-recipe", id);
  return preview;
}

async function inspectAfternoonReading(plot: Locator, touch: boolean) {
  // 14:00 is three quarters of the way through the 08:00–16:00 interval.
  const position = await plot.evaluate((element) => ({ x: element.clientWidth * 0.75, y: element.clientHeight / 2 }));
  if (touch) await plot.tap({ position });
  else await plot.click({ position });
}

test("chart, keyboard and table agree on missing measurements @cross-browser", async ({ page, hasTouch }) => {
  const preview = await openRecipe(page, "HistoryChart");
  const slider = preview.getByRole("slider", { name: "Время" });
  const tooltip = preview.locator(".history-tooltip");
  await expect(slider).toHaveAttribute("aria-valuetext", "12:00, Процессор 36%, Память 62%");
  await slider.press("ArrowLeft");
  await expect(slider).toHaveAttribute("aria-valuetext", "11:00, Процессор Нет данных, Память 58%");
  await expect(tooltip).toContainText("Процессор Нет данных");
  await expect(preview.locator(".history-point")).toHaveCount(1);

  await inspectAfternoonReading(preview.locator(".history-grid"), hasTouch);
  await expect(slider).toHaveAttribute("aria-valuetext", "14:00, Процессор 87%, Память Нет данных");
  await expect(tooltip).toContainText("Память Нет данных");
  await expect(preview.locator(".history-point")).toHaveCount(1);

  await slider.press("End");
  await expect(slider).toHaveAttribute("aria-valuetext", "16:00, Процессор 28%, Память 51%");
  await expect(preview.locator(".history-point")).toHaveCount(2);
  await preview.getByText("Показания по часам", { exact: true }).press("Enter");
  const table = preview.getByRole("table", { name: "Нагрузка на сервер" });
  await expect(table.getByRole("row").filter({ hasText: "11:00" })).toContainText(/Нет данных.*58%/);
  await expect(table.getByRole("row").filter({ hasText: "14:00" })).toContainText(/87%.*Нет данных/);
});

test("event log keeps the current record between virtual and wrapped pages @cross-browser", async ({ page }) => {
  const preview = await openRecipe(page, "EventLog");
  const list = preview.getByRole("list", { name: "Event log" });
  const rows = list.getByRole("listitem");
  const wrap = preview.getByRole("switch", { name: "Wrap long messages" });
  const status = preview.getByRole("status");
  await expect(status).toContainText("10000 of 10000");
  await expect(rows.first()).toHaveAttribute("aria-setsize", "10000");
  expect(await rows.count()).toBeLessThan(30);
  // Scroll the page to the list before testing the list's own keyboard scrolling.
  await list.scrollIntoViewIfNeeded();
  await list.press("End");
  await expect(list.getByText("#1", { exact: true })).toBeInViewport();
  await wrap.press("Space");
  await expect(status).toContainText("page 1250 of 1250");
  await expect(rows).toHaveCount(8);
  await expect(rows.last()).toContainText("#1");

  const numberField = preview.getByRole("textbox", { name: "Page number" });
  await numberField.fill("2");
  await numberField.press("Enter");
  await expect(rows.first()).toContainText("#9992");
  const message = list.getByText(/The export stopped/).first();
  await expect(message).toBeVisible();
  const fits = await message.evaluate((element) =>
    element.scrollWidth <= element.clientWidth && element.scrollHeight <= element.clientHeight
  );
  expect(fits).toBe(true);
  await wrap.press("Space");
  await list.scrollIntoViewIfNeeded();
  await expect(list.getByText("#9992", { exact: true })).toBeInViewport();
  await expect(rows.first()).toHaveAttribute("aria-setsize", "10000");

  await chooseDropdownOption(page, preview.getByRole("combobox", { name: "Event level" }), "Error");
  await expect(status).toContainText("2000 of 10000");
  await expect(rows.first()).toContainText("#9998");
  const search = preview.getByRole("searchbox", { name: "Search by message, time or ID" });
  await search.fill("11:59:58");
  await expect(rows).toHaveCount(1);
  await expect(rows.first()).toContainText("#9998");
  await search.fill("#10000");
  await expect(preview.getByText("No matching events")).toBeVisible();
  await preview.getByRole("button", { name: "Clear filters" }).click();
  await expect(search).toHaveValue("");
  await expect(status).toContainText("10000 of 10000");
  await expect(rows.first()).toContainText("#10000");
  await search.fill("WEEKLY");
  await expect(status).toContainText("4000 of 10000");
});
