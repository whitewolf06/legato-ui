import { expect, type Locator, type Page, test } from "@playwright/test";
import { expectInsetFocus } from "./field-focus";
import { russianPlaygroundUrl } from "./playground-url";

function docsUrl(baseURL: string | undefined, component: string): string {
  const url = new URL(baseURL ?? "http://127.0.0.1:4173/");
  url.search = "?view=docs&component=" + component;
  url.hash = "";
  return url.href;
}
const errors = new WeakMap<Page, string[]>();

test.beforeEach(async ({ page }) => {
  const messages: string[] = [];
  errors.set(page, messages);
  page.on("pageerror", (error) => messages.push(error.message));
});

test.afterEach(async ({ page }) => {
  expect(errors.get(page), "Input documentation has no runtime errors").toEqual([]);
});

test("a clipped text field keeps its focus mark inside the border, including forced colors", async ({ page, baseURL }) => {
  await page.goto(russianPlaygroundUrl(docsUrl(baseURL, "WlInput")), { waitUntil: "domcontentloaded" });
  const input = page.locator(".docs-content .docs-example-stage .wl-input").first();
  await input.evaluate((node) => {
    node.parentElement!.style.overflow = "hidden";
    node.parentElement!.style.padding = "0";
  });
  await input.click();
  await expect(input).toBeFocused();
  await expectInsetFocus(input);
  await page.emulateMedia({ forcedColors: "active" });
  await expect(input).toHaveCSS("outline-style", "solid");
  await expect(input).toHaveCSS("outline-width", "2px");
  await expect(input).toHaveCSS("outline-offset", "-2px");
  await input.press("Tab");
  await expect(input).not.toBeFocused();
  await expect(input).toHaveCSS("outline-style", "none");
});

test("checkbox documentation demonstrates a real mixed group, labels, validation and disabled state", async ({ page, baseURL }) => {
  await page.goto(russianPlaygroundUrl(docsUrl(baseURL, "WlCheckbox")), { waitUntil: "domcontentloaded" });
  const example = page.locator('[data-input-example="WlCheckbox"]');
  await expect(example).toBeVisible();
  const parent = example.getByRole("checkbox", { name: "Все доступные уведомления", exact: true });
  await expect.poll(() => parent.evaluate((node) => (node as HTMLInputElement).indeterminate)).toBe(true);
  await parent.press("Space");
  await expect(example.getByRole("checkbox", { name: "Письма", exact: true })).toBeChecked();
  const push = example.getByRole("checkbox", { name: "Push-уведомления", exact: true });
  await expect(push).toBeChecked();
  await expect.poll(() => parent.evaluate((node) => (node as HTMLInputElement).indeterminate)).toBe(false);
  await push.uncheck();
  await expect.poll(() => parent.evaluate((node) => (node as HTMLInputElement).indeterminate)).toBe(true);
  const consent = example.getByRole("checkbox", { name: "Согласен с условиями", exact: true });
  await expect(consent).toHaveAttribute("aria-invalid", "true");
  await expect(consent).toHaveAttribute("aria-describedby", "docs-checkbox-consent-desc");
  await consent.check();
  await expect(example.getByRole("alert")).toHaveCount(0);
  await expect(consent).not.toHaveAttribute("aria-invalid", "true");
  const mandatory = example.getByRole("checkbox", { name: "Системные уведомления обязательны", exact: true });
  await expect(mandatory).toBeDisabled();
  await expect(mandatory).toBeChecked();
  await example.getByRole("button", { name: "Снять доступные флажки", exact: true }).click();
  await expect(parent).not.toBeChecked();
  await expect(mandatory).toBeChecked();
  await expect(example.getByRole("status").filter({ hasText: "Выбрано уведомлений:" })).toContainText("Выбрано уведомлений: 0 из 2");
});

test("multiselect documentation filters and selects with the keyboard, removes chips and clears its model", async ({ page, baseURL }) => {
  await page.goto(russianPlaygroundUrl(docsUrl(baseURL, "WlMultiSelect")), { waitUntil: "domcontentloaded" });
  const example = page.locator('[data-input-example="WlMultiSelect"]');
  await expect(example).toBeVisible();
  const control = example.getByRole("combobox", { name: "Направления с фильтром", exact: true });
  await control.press("ArrowDown");
  await expect(control).toHaveAttribute("aria-expanded", "true");
  const filter = page.getByRole("combobox", { name: "Фильтр", exact: true });
  await filter.fill("Документация");
  await expect(page.getByRole("listbox").getByRole("option")).toHaveCount(1);
  await filter.press("Home");
  await filter.press("Enter");
  await expect(example.getByRole("status")).toContainText("Выбрано: 3");
  await expect(control).toHaveAttribute("aria-expanded", "true");
  await control.press("Escape");
  await expect(control).toHaveAttribute("aria-expanded", "false");
  await example.getByRole("button", { name: "Удалить Документация", exact: true }).click();
  await expect(example.getByRole("status")).toContainText("Выбрано: 2");
  await example.getByRole("button", { name: "Очистить направления", exact: true }).click();
  await expect(example.getByRole("status")).toContainText("Выбрано: 0");
  await expect(example.getByRole("combobox", { name: "Не менее одного направления", exact: true })).toHaveAttribute("aria-invalid", "true");
  await expect(example.getByText("Выберите хотя бы одно направление.", { exact: true })).toBeVisible();
  await expect(example.getByRole("combobox", { name: "Недоступный мультивыбор", exact: true })).toBeDisabled();
});

async function expectActiveMarker(filter: Locator, option: Locator): Promise<void> {
  await expect(filter).toBeFocused();
  await expect(option).toHaveAttribute("data-active", "true");
  await expect(filter).toHaveAttribute("aria-activedescendant", (await option.getAttribute("id"))!);
  await expect(option).toHaveCSS("box-shadow", "none");
  await expect(option).toHaveCSS("outline-style", "none");
  await expect.poll(() => option.evaluate((node) => {
    const marker = getComputedStyle(node, "::before");
    return marker.content !== "none" && parseFloat(marker.borderInlineStartWidth) > 0 && parseFloat(marker.height) > 0;
  })).toBe(true);
}

test("clearing a select removes the selection fill while keeping keyboard navigation", async ({ page, baseURL }) => {
  const url = new URL(russianPlaygroundUrl(docsUrl(baseURL, "WlSelect")));
  url.searchParams.set("theme", "legato");
  await page.goto(url.href, { waitUntil: "domcontentloaded" });
  const control = page.getByTestId("ds-example-preview").getByRole("combobox", { name: "Область", exact: true });
  const clear = control.getByRole("button", { name: "Очистить", exact: true });
  const list = page.getByRole("listbox");
  const team = list.getByRole("option", { name: "Команда", exact: true });
  await control.click();
  const filter = page.getByRole("combobox", { name: "Фильтр", exact: true });
  await expectInsetFocus(filter);
  await expectActiveMarker(filter, team);
  await expect(team).toHaveAttribute("aria-selected", "true");
  const selectedFill = await team.evaluate((option) => getComputedStyle(option).backgroundColor);

  await clear.click();
  await expect(clear).toHaveCount(0);
  await control.click();
  await page.mouse.move(0, 0);
  await expect(list.getByRole("option", { selected: true })).toHaveCount(0);
  await expectActiveMarker(filter, team);
  await expect(team).not.toHaveCSS("background-color", selectedFill);
  await team.hover();
  await expect(team).not.toHaveCSS("background-color", selectedFill);

  await filter.press("ArrowDown");
  await expectActiveMarker(filter, list.getByRole("option", { name: "Личное" }));
  await expect(team).toHaveAttribute("data-active", "false");
  await filter.press("Enter");
  await expect(control).toContainText("Личное");
});

test("clearing all multiselect choices removes selection while keyboard navigation keeps an active marker", async ({ page, baseURL }) => {
  const url = new URL(russianPlaygroundUrl(docsUrl(baseURL, "WlMultiSelect")));
  url.searchParams.set("theme", "legato");
  await page.goto(url.href, { waitUntil: "domcontentloaded" });
  const preview = page.getByTestId("ds-example-preview");
  await preview.getByRole("combobox", { name: "Направления", exact: true }).press("ArrowDown");
  const list = page.getByRole("listbox");
  const design = list.getByRole("option", { name: "Дизайн", exact: true });
  const all = page.getByRole("checkbox", { name: "Выбрать всё", exact: true });
  const filter = page.getByRole("combobox", { name: "Фильтр", exact: true });
  await expectInsetFocus(filter);
  await expectActiveMarker(filter, design);
  await expect(design).toHaveAttribute("aria-selected", "true");
  await expect(design.locator(".wl-multiselect__option-check")).toBeVisible();
  await filter.press("ArrowDown");
  await expectActiveMarker(filter, list.getByRole("option", { name: "Разработка" }));
  await expect(design).toHaveAttribute("data-active", "false");
  await filter.press("Home");
  await all.uncheck();
  await expect(list.locator('[aria-selected="true"]')).toHaveCount(0);
  await expect(preview.locator(".wl-multiselect__value-chip")).toHaveCount(0);
  await expect(design.locator(".wl-multiselect__option-check")).toHaveCount(0);
  await expect(design).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  await expect(design).toHaveCSS("box-shadow", "none");

  await filter.press("Home");
  await expectActiveMarker(filter, design);
  await filter.press("Enter");
  await expect(design).toHaveAttribute("aria-selected", "true");
  await expect(design.locator(".wl-multiselect__option-check")).toBeVisible();
  await expectActiveMarker(filter, design);
  await design.click();
  await expect(design).toHaveAttribute("aria-selected", "false");
  await expectActiveMarker(filter, design);
  await filter.press("Enter");
  await page.emulateMedia({ forcedColors: "active" });
  await expect(filter).toHaveCSS("outline-style", "solid");
  await expectActiveMarker(filter, design);
  await filter.press("Escape");
  await expect(preview.getByRole("combobox", { name: "Направления", exact: true })).toBeFocused();
});

test("unfiltered select controls keep their keyboard marker on the active option", async ({ page }) => {
  await page.goto("/e2e.html?review-control-width", { waitUntil: "domcontentloaded" });
  const group = page.getByTestId("control-width-fixture").locator('[data-fluid="false"]');
  for (const name of ["Select", "Multiple"]) {
    const field = group.getByRole("combobox", { name, exact: true });
    await field.press("ArrowDown");
    const active = page.getByRole("listbox").locator('[data-active="true"]');
    await expect(field).toBeFocused();
    await expect(active).not.toHaveCSS("box-shadow", "none");
    await page.emulateMedia({ forcedColors: "active" });
    await expect(active).toHaveCSS("outline-style", "solid");
    await field.press("Escape");
    await expect(field).toHaveAttribute("aria-expanded", "false");
    await page.emulateMedia({ forcedColors: "none" });
  }
});

test("file documentation preserves cancelled batches and enforces local upload rejection, removal and replacement", async ({ page, baseURL }) => {
  await page.goto(russianPlaygroundUrl(docsUrl(baseURL, "WlFilePicker")), { waitUntil: "domcontentloaded" });
  const picker = page.locator('[data-input-example="WlFilePicker"]');
  await expect(picker).toBeVisible();
  const input = picker.locator('input[type="file"]').first();
  const batch = [{ name: "notes.txt", mimeType: "text/plain", buffer: Buffer.from("Notes") }, { name: "agenda.txt", mimeType: "text/plain", buffer: Buffer.from("Agenda") }];
  await input.setInputFiles(batch);
  await expect(picker.getByRole("status")).toContainText("Документов: 2");
  await expect(input).toHaveValue("");
  await input.dispatchEvent("cancel");
  await expect(picker.getByRole("status")).toContainText("Выбор отменён. Прежний список файлов сохранён");
  await expect(picker.getByRole("listitem")).toHaveCount(2);
  await input.setInputFiles(batch);
  await expect(picker.getByRole("status")).toContainText("Выбрано файлов: 2");
  await expect(picker.getByRole("listitem")).toHaveCount(2);
  await expect(picker.getByRole("button", { name: "Недоступный выбор", exact: true })).toBeDisabled();
  await picker.getByRole("button", { name: "Очистить файлы", exact: true }).click();
  await expect(picker.getByRole("listitem")).toHaveCount(0);
  await expect(picker.getByRole("status")).toContainText("Документов: 0");

  await page.goto(russianPlaygroundUrl(docsUrl(baseURL, "WlFileUpload")), { waitUntil: "domcontentloaded" });
  const upload = page.locator('[data-input-example="WlFileUpload"]');
  await expect(upload).toBeVisible();
  const documents = upload.getByRole("region", { name: "Документы: тип, размер и количество", exact: true });
  const docsInput = documents.locator('input[type="file"]');
  await docsInput.setInputFiles([...batch, { name: "unsafe.exe", mimeType: "application/octet-stream", buffer: Buffer.from("Rejected") }]);
  await expect(upload.getByRole("status")).toContainText("Документов: 2");
  await expect(documents.getByRole("alert")).toContainText("тип файла не поддерживается");
  await docsInput.setInputFiles({ name: "third.txt", mimeType: "text/plain", buffer: Buffer.from("Third") });
  await expect(documents.getByRole("alert")).toContainText("лимит файлов: 2");
  await documents.getByRole("button", { name: "Удалить notes.txt", exact: true }).click();
  await expect(upload.getByRole("status")).toContainText("Документов: 1");
  await docsInput.setInputFiles({ name: "third.txt", mimeType: "text/plain", buffer: Buffer.from("Third") });
  await expect(upload.getByRole("status")).toContainText("Документов: 2");
  await docsInput.dispatchEvent("cancel");
  await expect(documents.getByRole("button", { name: "Удалить third.txt", exact: true })).toBeVisible();
  const images = upload.getByRole("region", { name: "Один файл заменяет предыдущий", exact: true });
  const imageInput = images.locator('input[type="file"]');
  await imageInput.setInputFiles({ name: "first.png", mimeType: "image/png", buffer: Buffer.from("First image payload") });
  await imageInput.setInputFiles({ name: "second.png", mimeType: "image/png", buffer: Buffer.from("Second image payload") });
  await expect(images.getByRole("button", { name: "Удалить first.png", exact: true })).toHaveCount(0);
  await expect(images.getByRole("button", { name: "Удалить second.png", exact: true })).toBeVisible();
  await expect(upload.getByRole("status")).toContainText("Изображений: 1");
  await upload.getByRole("button", { name: "Очистить списки и ошибки", exact: true }).click();
  await expect(upload.getByRole("alert")).toHaveCount(0);
  await expect(upload.getByRole("status")).toHaveText("Документов: 0. Изображений: 0.");
});

test("autocomplete object examples preserve typed text, update complete suggestions and select objects", async ({ page, baseURL }) => {
  await page.goto(russianPlaygroundUrl(docsUrl(baseURL, "WlAutocomplete")), { waitUntil: "domcontentloaded" });
  const example = page.locator('[data-input-example="WlAutocomplete"]');
  await expect(example).toBeVisible();
  const control = example.getByRole("combobox", { name: "Ответственный", exact: true });
  await control.fill("Дми");
  await expect(control).toHaveValue("Дми");
  const list = page.getByRole("listbox");
  await expect(list.getByRole("option")).toHaveCount(1);
  await expect(list.getByRole("option", { name: "Дмитрий", exact: true })).toBeVisible();
  await control.press("Home");
  await control.press("Enter");
  await expect(control).toHaveValue("Дмитрий");
  await expect(example.getByRole("status")).toContainText("Ответственный: Дмитрий");
  await example.getByRole("button", { name: "Показать участников", exact: true }).click();
  await page.getByRole("listbox").getByRole("option", { name: "Елена", exact: true }).click();
  await expect(example.getByRole("status")).toContainText("Участники: Анна, Елена");
  await expect(example.getByRole("button", { name: "Удалить Елена", exact: true })).toBeVisible();
  await example.getByRole("button", { name: "Очистить выбранные значения", exact: true }).click();
  await expect(control).toHaveValue("");
  await expect(example.getByRole("status")).toHaveText("Ответственный: не выбран. Участники: не выбраны.");
  await expect(example.getByRole("button", { name: "Удалить Елена", exact: true })).toHaveCount(0);
});

test("autocomplete keeps one focus ring and anchors suggestions to the full chip field", async ({ page, baseURL }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(russianPlaygroundUrl(docsUrl(baseURL, "WlAutocomplete")), { waitUntil: "domcontentloaded" });
  const input = page.locator("#docs-auto-multiple");
  const field = page.locator(".wl-autocomplete").filter({ has: input });
  const button = field.locator(".wl-autocomplete__dropdown");
  const popup = page.locator(".wl-autocomplete-overlay:not([inert])");
  await button.click();
  await expect(input).toBeFocused();
  await expectInsetFocus(field);

  async function expectAligned() {
    await expect(popup).toBeVisible();
    await expect.poll(async () => {
      const [anchor, panel] = await Promise.all([field.boundingBox(), popup.boundingBox()]);
      if (!anchor || !panel) return Infinity;
      return Math.max(Math.abs(anchor.x - panel.x), Math.abs(anchor.width - panel.width));
    }).toBeLessThan(1);
  }
  await expectAligned();
  await button.click();
  await expect(popup).toHaveCount(0);
  await input.fill("Ел");
  await expect(popup.getByRole("option")).toHaveCount(1);
  await expectAligned();
  await input.press("Enter");
  await expect(field.locator(".wl-multiselect__chip")).toHaveCount(2);
  await expect(input).toBeFocused();
  await input.press("ArrowDown");
  await expect(popup.getByRole("option")).toHaveCount(4);
  await expectAligned();
  await input.press("Escape");
  await expect(popup).toHaveCount(0);
  await input.press("Backspace");
  await expect(field.locator(".wl-multiselect__chip")).toHaveCount(1);
  await input.fill("Ел");
  await expect(popup.getByRole("option")).toHaveCount(1);
  await field.locator(".wl-multiselect__chip-remove").click();
  await expect(input).toBeFocused();
  await expectInsetFocus(field);
  await expect(input).toHaveValue("Ел");
  await expect(popup.getByRole("option")).toHaveCount(1);
});

test("date picker fits and centers its grid as the field and viewport resize", async ({ page, baseURL }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(russianPlaygroundUrl(docsUrl(baseURL, "WlDatePicker")), { waitUntil: "domcontentloaded" });
  const field = page.locator(".docs-content .docs-example-stage").first().locator(".wl-dp");
  const panel = page.locator(".wl-dp__panel:not([inert])");
  await field.getByRole("button").click();
  await expectInsetFocus(field);
  await expect(field.getByRole("button")).toHaveCSS("outline-style", "none");
  const resizeField = (width: number) => field.evaluate((node, pixels) => {
    node.style.width = pixels + "px";
  }, width);
  await resizeField(460);
  await expect(panel).toHaveCSS("width", "360px");
  const center = (node: Element) => {
    const rect = node.getBoundingClientRect();
    return rect.x + rect.width / 2;
  };
  await expect.poll(async () => Math.abs(await field.evaluate(center) - await panel.evaluate(center))).toBeLessThan(1);
  async function expectFullGrid(view: string) {
    await expect(panel.locator(view)).toBeVisible();
    const header = await panel.locator(".wl-dp__header").boundingBox();
    const grid = await panel.locator(view).boundingBox();
    expect(grid?.width).toBe(header?.width);
    expect(grid?.x).toBe(header?.x);
  }
  await expectFullGrid(".wl-dp__table");
  await panel.locator(".wl-dp__view-btn").first().click();
  await expectFullGrid(".wl-dp__choices");
  await resizeField(180);
  await expect(panel).toHaveCSS("width", "280px");
  await page.setViewportSize({ width: 272, height: 640 });
  await expect(panel).toHaveCSS("width", "264px");
  await expect(panel).toHaveCSS("left", "4px");
  expect(await panel.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
});

test("date range focus follows the active endpoint without an outer ring @cross-browser", async ({ page, baseURL }) => {
  await page.goto(russianPlaygroundUrl(docsUrl(baseURL, "WlDatePicker")), { waitUntil: "domcontentloaded" });
  const range = page.getByTestId("docs-date-range");
  const endpoints = range.locator(".wl-dp__input");
  await expect(endpoints).toHaveCount(2);
  const start = endpoints.first();
  const end = endpoints.last();
  await start.focus();
  await expectInsetFocus(start);
  await start.press("Tab");
  await expect(end).toBeFocused();
  await expectInsetFocus(end);
  await expect(start).toHaveCSS("box-shadow", "none");
  await expect(range).toHaveCSS("outline-style", "none");
  expect(await range.evaluate((node) => getComputedStyle(node, "::after").boxShadow)).toBe("none");
  await end.press("Shift+Tab");
  await expect(start).toBeFocused();
  await expectInsetFocus(start);
  await expect(end).toHaveCSS("box-shadow", "none");
});
