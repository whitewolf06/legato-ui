import { expect, type Locator } from "@playwright/test";

/** A joined field and its nested input must draw exactly one visible indicator. */
export async function expectInsetFocus(field: Locator, token: "--wl-focus-color" | "--wl-focus-invalid-color" = "--wl-focus-color") {
  await expect.poll(() => field.evaluate((root, colorToken) => {
    const input = root.querySelector("input:not([type=hidden]), textarea") ?? root;
    const expected = document.createElement("span").style;
    expected.color = getComputedStyle(root).getPropertyValue(colorToken);
    const indicators: string[] = [];
    const nodes = new Set([input, input.parentElement!, root]);
    if (document.activeElement && root.contains(document.activeElement)) nodes.add(document.activeElement);
    for (const node of nodes) {
      for (const pseudo of [null, "::after"]) {
        const style = getComputedStyle(node, pseudo);
        if (pseudo && ["none", "normal"].includes(style.content)) continue;
        if (style.display === "none" || style.visibility === "hidden" || style.opacity === "0") continue;
        const owner = node.className + (pseudo ?? "");
        if (style.outlineStyle !== "none" && parseFloat(style.outlineWidth) > 0)
          indicators.push(owner + " outline: " + style.outline);
        const shadow = style.boxShadow;
        if (!shadow || shadow === "none") continue;
        // Engines serialize the inset keyword and the color in different positions.
        const lengths = shadow.replace(expected.color, "").replace("inset", "").trim();
        const spread = /^0px 0px 0px (\d+(?:\.\d+)?)px$/.exec(lengths)?.[1];
        const valid = node === root && expected.color && shadow.includes(expected.color)
          && shadow.includes("inset") && Number(spread) >= 1;
        indicators.push(valid ? colorToken : owner + " shadow: " + shadow);
      }
    }
    return indicators;
  }, token), { message: "One inset focus ring on the whole field, with no nested or outer ring" }).toEqual([token]);
}
