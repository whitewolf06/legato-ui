import { expect, type Page, test } from "@playwright/test";

test("the type grid uses actual controls, supports custom text and preserves settings when comparing CSS", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/accept160/type.html?theme=legato-dark&size=md&font=Arial&leading=1.5&offset=0.5");
  const grid = page.locator(".grid");
  await expect(grid).toBeVisible();
  await expect(page).toHaveURL(/\/qa\/type\.html\?/);
  await expect(page.locator("html")).toHaveAttribute("data-wl-theme", "legato-dark");
  const samples = grid.locator("[data-kind]");
  const missing = await samples.evaluateAll((nodes) => nodes.filter((node) => {
    const { frame, ink } = (node as HTMLElement).dataset;
    return !frame || !ink || !node.querySelector(frame) || !node.querySelector(ink);
  }).map((node) => node.getAttribute("data-kind")));
  expect(missing).toEqual([]);
  await expect(grid.locator('input[type="password"]').last()).not.toHaveValue("");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width + 1);
  await page.getByLabel("Подпись").fill("Сохранить");
  await page.getByRole("searchbox").fill("WlButton");
  const firstLabel = grid.locator(".wl-btn__label").first();
  await expect(firstLabel).toHaveText("Сохранить");
  const compare = page.getByRole("link", { name: "До правок" });
  if (await compare.count()) {
    await compare.click();
    await expect(page.getByText("Показаны сохранённые стили", { exact: false })).toBeVisible();
    await expect(firstLabel).toHaveText("Сохранить");
    await page.getByRole("link", { name: "Вернуться к текущим стилям" }).click();
    await expect(firstLabel).toHaveText("Сохранить");
    await expect(page.getByRole("searchbox")).toHaveValue("WlButton");
  } else {
    await expect(page.getByText("pnpm qa:baseline")).toBeVisible();
  }
  expect(errors).toEqual([]);
});

// Measure rendered glyphs instead of line boxes. Both images have the same borders,
// icons and backgrounds, so the only changed pixels belong to the text.
async function measureLabels(page: Page) {
  const boxes = await page.evaluate(async () => {
    const bench = document.createElement("div");
    bench.id = "glyph-bench";
    document.body.prepend(bench);
    const samples = [];
    for (const name of ["WlButton", "WlCopyButton", "WlInput", "WlPasswordInput"]) {
      const selector = name.endsWith("Button") ? ".wl-btn" : ".wl-input-wrap";
      const original = document.querySelector("[data-case=" + name + "] " + selector);
      if (!original) throw new Error("Missing control " + name);
      for (const offset of [0, 0.25, 0.5, 0.75]) {
        const row = document.createElement("div");
        const control = original.cloneNode(true) as HTMLElement;
        row.style.top = offset + "px";
        row.append(control);
        bench.append(row);
        const label = control.querySelector<HTMLElement>("input, .wl-btn__label")!;
        const frame = label instanceof HTMLInputElement ? label : control;
        samples.push({ name, offset, frame, label });
      }
    }
    await document.fonts.ready;
    return samples.map(({ name, offset, frame, label }) => {
      const rect = frame.getBoundingClientRect();
      const ink = label.getBoundingClientRect();
      return {
        name, offset, x: Math.floor(ink.left + 1), y: Math.round(rect.top), height: rect.height,
        right: Math.floor(ink.right - (label instanceof HTMLInputElement ? 34 : 0))
      };
    });
  });

  const bench = page.locator("#glyph-bench");
  const visible = await bench.screenshot();
  await bench.evaluate((el) => el.classList.add("hide-text"));
  const hidden = await bench.screenshot();
  const metrics = await page.evaluate(async ({ images, boxes }) => {
    const [on, off] = await Promise.all(images.map(async (encoded) => {
      const bytes = Uint8Array.from(atob(encoded), (v) => v.charCodeAt(0));
      const bitmap = await createImageBitmap(new Blob([bytes], { type: "image/png" }));
      const canvas = document.createElement("canvas");
      canvas.width = bitmap.width;
      canvas.height = bitmap.height;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(bitmap, 0, 0);
      return ctx.getImageData(0, 0, bitmap.width, bitmap.height);
    }));
    if (!on || !off || on.width !== off.width || on.height !== off.height) {
      throw new Error("Controls moved between the two screenshots");
    }
    return boxes.map(({ name, offset, x, right, y, height }) => {
      let sum = 0;
      let moment = 0;
      for (let j = y; j < y + height; j++) {
        for (let i = x; i < right; i++) {
          const index = 4 * (j * on.width + i);
          const delta = Math.abs(on.data[index]! - off.data[index]!);
          if (delta < 26) continue;
          sum += delta;
          moment += delta * (j + 0.5);
        }
      }
      if (!sum) throw new Error("No text found in " + name);
      return { name, offset, center: moment / sum - (y + height / 2) };
    });
  }, { images: [visible.toString("base64"), hidden.toString("base64")], boxes });
  return { metrics, visible };
}

test("labels stay centered at fractional layout offsets", async ({ page }, info) => {
  await page.goto("/focus/?font=Arial&leading=1.5");
  await page.locator('[data-case="WlInput"] input').fill("Привет");
  await page.locator('[data-case="WlPasswordInput"] input').fill("1234567890");
  await page.locator('[data-case="WlPasswordInput"] input').blur();
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.addStyleTag({ content: `
    #glyph-bench { display:grid; grid-template-columns:repeat(2, 180px); width:360px; background:var(--wl-bg); }
    #glyph-bench > div { position:relative; display:flex; align-items:center; padding:0 4px; height:54px; min-width:0; }
    #glyph-bench * { transition:none !important; animation:none !important; caret-color:transparent; }
    #glyph-bench.hide-text * { -webkit-text-fill-color:transparent !important; }
  ` });
  const { metrics, visible } = await measureLabels(page);
  await info.attach("glyphs", { body: visible, contentType: "image/png" });
  await info.attach("centers", { body: JSON.stringify(metrics), contentType: "application/json" });
  for (const name of new Set(metrics.map((r) => r.name))) {
    const centers = metrics.filter((r) => r.name === name).map((r) => r.center);
    // Font substitution differs by OS. A repeatable one-pixel jump on Windows is the regression.
    if (process.platform === "win32") {
      expect(Math.max(...centers.map(Math.abs)), name).toBeLessThan(0.9);
      expect(Math.max(...centers) - Math.min(...centers), name).toBeLessThan(0.75);
    } else {
      expect(Math.max(...centers.map(Math.abs)), name).toBeLessThan(2);
    }
  }
});
