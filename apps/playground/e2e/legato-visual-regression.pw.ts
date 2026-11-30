import { expect, type Locator, type Page, test } from "@playwright/test";
import { russianPlaygroundUrl } from "./playground-url";
import { chooseDropdownOption } from "./select-helpers";

function playgroundViewUrl(baseURL: string | undefined, view: string, theme: string): string {
  const url = new URL(baseURL ?? "http://127.0.0.1:4173/");
  url.search = new URLSearchParams({ view, theme }).toString();
  return url.href;
}

async function readyForDrawing(page: Page, theme: string): Promise<void> {
  // Unlike the classic geometry baselines, this suite must use the shipped font.
  await expect(page.locator("html")).toHaveAttribute("data-wl-theme", theme);
  await expect(page.locator("body")).toHaveCSS("font-family", /^"?Legato Sans Core"?,.*Legato Sans/);
  const faces = await page.evaluate(async () => {
    const loaded = [];
    for (const weight of [100, 300, 400, 500, 600, 700]) {
      for (const style of ["normal", "italic"]) {
        const fonts = await document.fonts.load(`${style} ${weight} 16px 'Legato Sans'`, "Гавиа Gavia 0123456789 Ĩ Қ a\u0323\u0301");
        loaded.push(fonts.map((font) => ({
          family: font.family, weight: font.weight, style: font.style, status: font.status, unicodeRange: font.unicodeRange
        })));
      }
    }
    await document.fonts.ready;
    return loaded;
  });
  expect(faces).toHaveLength(12);
  for (const [index, pair] of faces.entries()) {
    expect(pair).toHaveLength(1);
    expect(new Set(pair.map((font) => font.unicodeRange)).size).toBe(1);
    for (const font of pair) {
      expect(font).toMatchObject({
        family: "Legato Sans", weight: "100 700", style: index % 2 === 0 ? "normal" : "italic", status: "loaded"
      });
    }
  }
  await page.mouse.move(0, 0);
}

async function prepareSectionCrops(page: Page): Promise<void> {
  // Tall element screenshots temporarily expand the viewport. Keep a sticky
  // header from being painted into their crop; its real layout has its own PNG.
  await page.addStyleTag({ content: "html { scroll-behavior: auto; } .pg-top { position: static; }" });
}

async function capture(target: Locator, name: string): Promise<void> {
  await target.scrollIntoViewIfNeeded();
  await target.locator("img").evaluateAll(async (images) => {
    await Promise.all(images.map((image) => (image as HTMLImageElement).decode()));
  });
  const page = target.page();
  const viewport = page.viewportSize();
  const bounds = await target.boundingBox();
  const overlay = await target.evaluate((element) => Boolean(element.closest(".wl-overlay, .wl-dialog, .wl-drawer, .wl-command-palette")));
  // Chromium may leave beyond-viewport glyph rows unpainted. Fit tall sections
  // in the capture viewport while keeping the responsive width unchanged.
  // A fullscreen dialog follows 100dvh: enlarging its viewport would enlarge the
  // dialog itself and record a screen taller than the actual mobile viewport.
  if (!overlay && viewport && bounds && bounds.height + 200 > viewport.height) {
    await page.setViewportSize({ width: viewport.width, height: Math.ceil(bounds.height) + 200 });
  }
  try {
    await target.evaluate((element, isOverlay) => {
      if (!isOverlay) {
        window.scrollTo({ top: element.getBoundingClientRect().top + window.scrollY, behavior: "instant" });
      }
    }, overlay);
    await page.evaluate(async () => {
      // A resized capture viewport needs a complete paint before Chromium clips it.
      for (let frame = 0; frame < 3; frame += 1) {
        await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
      }
    });
    if (process.env.GAVIA_VISUAL_REVIEW === "1") {
      // Review artifacts are never accepted automatically as reference images.
      await target.screenshot({ path: test.info().outputPath(`review-${name}`), animations: "disabled", caret: "hide", scale: "css" });
    }
    // Compare every image in the batch, even when an earlier image differs.
    await expect.soft(target).toHaveScreenshot(name, { maxDiffPixelRatio: name.includes("-font-") ? 0.0002 : 0.002 });
  } finally {
    if (viewport) await page.setViewportSize(viewport);
  }
}

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-10-01T12:00:00Z"));
});

async function captureOpenComponent(page: Page, preview: Locator, component: string, theme: string): Promise<void> {
  if (component === "WlSelect") {
    await preview.getByRole("combobox", { name: "Область" }).press("Enter");
    const overlay = page.locator(".wl-select-overlay");
    await expect(overlay).not.toHaveClass(/wl-pop-motion-enter-/);
    await expect(overlay).toHaveCSS("transform", "none");
    // The removed component picker must not leave the pointer over an
    // unrelated option in this keyboard-opened list.
    await page.mouse.move(0, 0);
    await capture(page.getByRole("listbox"), `${theme}-select-open.png`);
  } else {
    await preview.getByRole("button", { name: "Открыть диалог" }).press("Enter");
    await capture(page.getByRole("dialog", { name: "Сведения о материале" }), `${theme}-dialog.png`);
  }
}

for (const theme of ["legato", "legato-dark"]) {
  test(`${theme}: home header, hero and project panels`, async ({ page, baseURL }) => {
    await page.goto(russianPlaygroundUrl(playgroundViewUrl(baseURL, "home", theme)), { waitUntil: "domcontentloaded" });
    const home = page.getByTestId("home-page");
    await expect(home).toBeVisible();
    await readyForDrawing(page, theme);
    await capture(page.locator(".pg-top"), `${theme}-header.png`);
    await prepareSectionCrops(page);
    // Preserve page spacing and fonts; crops cover the responsive layout.
    await capture(home.locator(".home-hero"), `${theme}-home-hero.png`);
    await capture(home.locator(".home-project-grid"), `${theme}-home-projects.png`);
    await expect.poll(() => page.evaluate(() =>
      document.documentElement.scrollWidth - document.documentElement.clientWidth
    )).toBeLessThanOrEqual(1);
  });

  test(`${theme}: Cyrillic, Latin, numeral spacing and all six weights`, async ({ page, baseURL }) => {
    await page.goto(russianPlaygroundUrl(playgroundViewUrl(baseURL, "font", theme)), { waitUntil: "domcontentloaded" });
    const font = page.getByTestId("font-page");
    await expect(font).toBeVisible();
    await readyForDrawing(page, theme);
    await prepareSectionCrops(page);
    await capture(font.locator(".wl-type-hero"), `${theme}-font-hero.png`);
    await capture(font.locator("#wl-type-proof"), `${theme}-font-alphabets.png`);
    await capture(font.locator("#wl-type-weights"), `${theme}-font-weights.png`);
    await capture(font.locator("#wl-type-numbers"), `${theme}-font-numerals.png`);
  });

  test(`${theme}: selected control and dialog with actual font`, async ({ page, baseURL }) => {
    await page.goto(russianPlaygroundUrl(playgroundViewUrl(baseURL, "system", theme)), { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { name: "Дизайн-система" })).toBeVisible();
    await readyForDrawing(page, theme);
    await prepareSectionCrops(page);
    const explorer = page.getByTestId("ds-explorer");
    const preview = page.getByTestId("ds-example-preview");
    for (const component of ["WlSelect", "WlDialog"]) {
      await chooseDropdownOption(page, page.getByRole("combobox", { name: "Компонент", exact: true }), component);
      await expect(explorer).toHaveAttribute("data-component", component);
      await expect(preview.locator(":scope > .wl-stack")).toBeVisible();
      await captureOpenComponent(page, preview, component, theme);
      await page.keyboard.press("Escape");
      await expect(page.locator(".wl-select-overlay, .wl-dialog")).toHaveCount(0);
    }
  });

  test(`${theme}: key recipes, drawer and command palette with actual font`, async ({ page, baseURL }) => {
    await page.goto(russianPlaygroundUrl(playgroundViewUrl(baseURL, "system", theme)), { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { name: "Дизайн-система" })).toBeVisible();
    await readyForDrawing(page, theme);
    await prepareSectionCrops(page);

    const recipe = page.getByTestId("ds-recipe-preview");
    for (const id of ["MaterialList", "ProjectWizard"]) {
      await page.locator(`[data-testid="ds-recipes"] [data-recipe="${id}"]`).first().press("Enter");
      await expect(recipe).toHaveAttribute("data-recipe", id);
      await expect(recipe.locator(":scope > :first-child")).toBeVisible();
      await capture(recipe, `${theme}-recipe-${id}.png`);
    }

    await chooseDropdownOption(page, page.getByRole("combobox", { name: "Компонент", exact: true }), "WlDrawer");
    await expect(page.getByTestId("ds-explorer")).toHaveAttribute("data-component", "WlDrawer");
    const preview = page.getByTestId("ds-example-preview");
    await preview.getByRole("button", { name: "Открыть панель" }).press("Enter");
    const drawer = page.getByRole("dialog", { name: "О материале" });
    await capture(drawer, `${theme}-drawer.png`);
    await page.keyboard.press("Escape");
    await expect(drawer).toHaveCount(0);

    await page.locator(".pg-top").getByRole("button", { name: /^Поиск/ }).press("Enter");
    const palette = page.getByRole("dialog", { name: "Командная палитра" });
    await expect(palette.getByRole("combobox")).toBeFocused();
    await capture(palette, `${theme}-palette-focus.png`);
  });
}

for (const theme of ["legato", "legato-dark"]) {
  test(`${theme}: installation and profile form in the default typeface`, async ({ page, baseURL }) => {
    await page.goto(russianPlaygroundUrl(playgroundViewUrl(baseURL, "home", theme)), { waitUntil: "domcontentloaded" });
    await expect(page.locator("html")).toHaveAttribute("data-wl-theme", theme);
    await expect(page.locator("body")).toHaveCSS("font-family", /Legato Sans Core/);
    const faces = await page.evaluate(async () => {
      const loaded = await document.fonts.load('400 16px "Legato Sans Core"', "Типографика Legato");
      await document.fonts.ready;
      return loaded.length;
    });
    expect(faces).toBeGreaterThan(0);
    await prepareSectionCrops(page);
    await capture(page.getByTestId("home-page").locator(".home-onboarding"), `${theme}-installation.png`);

    await page.goto(russianPlaygroundUrl(playgroundViewUrl(baseURL, "system", theme)), { waitUntil: "domcontentloaded" });
    await page.locator('[data-testid="ds-recipes"] [data-recipe="ProfileForm"]').first().press("Enter");
    const recipe = page.getByTestId("ds-recipe-preview");
    await expect(recipe).toHaveAttribute("data-recipe", "ProfileForm");
    await expect(recipe.locator("#recipe-profile-name")).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    await prepareSectionCrops(page);
    await page.mouse.move(0, 0);
    await capture(recipe, `${theme}-profile-form.png`);
  });
}
