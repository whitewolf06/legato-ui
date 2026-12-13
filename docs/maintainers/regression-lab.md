# Local regression lab

The Playground has a set of development-only pages for reviewing a change in
context. Start the workspace with `pnpm qa` from the repository root. This
serves the current checkout on the loopback interface, with a fixed origin
so the browser can restore previous verdicts. If that port already serves
this checkout, open the links directly.

| Page | What to check |
| --- | --- |
| [Release review](http://127.0.0.1:5192/qa/) | Work through the feature scenarios. Record a verdict and notes, then download the JSON for the review. |
| [Focus](http://127.0.0.1:5192/focus/) | Move with Tab and Shift+Tab. Repeat with the mouse. Compare clipping, scrolling containers, invalid and disabled controls across sizes and densities. |
| [Type and alignment](http://127.0.0.1:5192/qa/type.html) | Change the label, theme, font, leading and grid offset. Compare the text to the center guide and nearby icons. Try tall letters and descenders. |
| [Live catalog](http://127.0.0.1:5192/qa/catalog.html) | Iterate through the manifest, filter by category or component name and inspect the real Playground examples. |

Review answers are local to the browser, origin and package version. Export
before clearing data, changing versions or sharing the result. The checklist
in `apps/playground/qa/Review.vue` is curated for each candidate. Preserve
check IDs while the meaning stays the same. The catalog follows the manifest
automatically. Add dedicated focus and type samples for newly relevant controls.

## Compare a CSS change

1. Before editing, run `pnpm qa:baseline` once. It replaces the local style
   reference in `apps/playground/qa/.reference`. Reload the type page.
2. Reproduce the same text and settings, then toggle the previous styles.
   The comparison preserves the current markup, component code and theme.
   It isolates changes in the saved base and component styles.
3. For the fractional-pixel case, try [Arial with 1.5 leading](http://127.0.0.1:5192/qa/type.html?font=Arial&leading=1.5&offset=0.5)
   and switch between 0 and 0.5 pixels. See [optical alignment](../guide/text-alignment.md)
   for measurement details.

## Automated regression checks

Run `pnpm qa:typecheck` and `pnpm qa:test`. The latter needs the workspace
Playwright Chromium browser. It starts Vite when needed and runs in isolated
desktop and mobile browser contexts. It checks catalog coverage, review
navigation, saved answers, JSON export and text rendering. No CSS snapshot
is required. The glyph check renders the same controls twice with and without
text fill, then compares contrast-weighted pixel centers at four offsets.
Windows is the reference platform for the Arial case. Font substitutions on
other systems can have different metrics.

The lab lives outside the production entry points and the package. Keep
generated CSS, exported answers and browser artifacts out of Git. The local
lab supplements the [release checks](quality.md). Record real-device,
assistive-technology and owner acceptance results separately.
