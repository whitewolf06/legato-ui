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
});
