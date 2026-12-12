// @vitest-environment node
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, it } from "vitest";
import baseline from "../fixtures/compatibility-1.3.0/contract.json";

const styles = fileURLToPath(new URL("../../styles/", import.meta.url));

function stylesheet(path: string, loaded = new Set<string>()): string {
  if (loaded.has(path)) return "";
  loaded.add(path);
  return readFileSync(path, "utf8").replace(/@import "\.\/([^"]+)";/g,
    (_, relative: string) => stylesheet(join(dirname(path), relative), loaded));
}

it.each(["steps.css", "stepper.css"])("loads vertical step spacing from %s", (file) => {
  const css = stylesheet(join(styles, "components", file));
  expect(css).toMatch(/\.wl-steps:where\(\[data-orientation="vertical"\]\)\s*\{[^}]*\bgap:\s*var\(--wl-space-sm\)/);
});

it("keeps all 1.3 public CSS classes reachable from base and primitives", () => {
  const css = ["base.css", "primitives.css", "reset.css"].map((file) => stylesheet(join(styles, file))).join("\n");
  const classes = new Set([...css.matchAll(/\.(wl-[\w-]+)/g)].map((match) => match[1]));
  expect(baseline.classes.filter((name) => !classes.has(name))).toEqual([]);
});

it("resolves component entry points inside the component cascade layer", () => {
  const components = join(styles, "components");
  for (const file of readdirSync(components).filter((name) => name.endsWith(".css"))) {
    const styles = stylesheet(join(components, file));
    expect(styles, file).toContain("@layer wl.components {");
    expect(styles, file).not.toContain("@import");
  }
  const button = stylesheet(join(components, "button.css"));
  expect(button).toContain(".wl-btn");
  expect(button).not.toMatch(/\.wl-(calendar|table|sidebar)\b/);

  const dateTime = stylesheet(join(components, "date-time-picker.css"));
  expect(dateTime).toContain(".wl-date-time-picker");
  expect(dateTime).toContain(".wl-dp");
  expect(dateTime).toContain(".wl-time-picker");
  expect(stylesheet(join(components, "tree-table.css"))).toContain(".wl-icon");
  expect(button).toContain(".wl-visually-hidden");

  const treeSelect = stylesheet(join(components, "tree-select.css"));
  expect(treeSelect).toContain(".wl-pop-motion-enter-active");
  expect(treeSelect).toContain(".wl-pop-motion-leave-active");
});

it("exposes optional layout, surface and text helpers in primitives.css", () => {
  const primitives = stylesheet(join(styles, "primitives.css"));
  for (const selector of [
    ".wl-surface--soft",
    ".wl-surface--raised",
    ".wl-spacer",
    ".wl-truncate",
    ".wl-line-clamp",
    ".wl-tabular-nums",
    ".wl-text-accent",
    ".wl-text-success",
    ".wl-text-warning",
    ".wl-text-danger",
    ':where(.wl-stack, .wl-inline)[data-align="end"]',
    ':where(.wl-stack, .wl-inline)[data-justify="between"]',
    ':where(.wl-inline)[data-wrap="nowrap"]',
    ':where(.wl-surface)[data-padding="md"]'
  ]) {
    expect(primitives, selector).toContain(selector);
  }
});
