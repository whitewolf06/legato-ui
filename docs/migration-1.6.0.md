# Upgrading to Legato UI 1.6.0

Update `legato-ui` and rebuild the styles you already import. No component,
model, token or import changes are required.

## Focus and alignment

Text fields, selectors and date or time inputs now keep a single focus mark
inside their bounds. Joined fields draw it above the segments so it stays
visible inside a clipped card or scroll container. Keyboard actions and
date range endpoints remain individually identifiable. Forced colors use
an inward system outline where the browser suppresses shadows.

If your application adds its own focus outline or shadow, check for overlapping
indicators in your theme. A custom focus treatment should also work at the edges
of a scroll container, on invalid fields and with forced colors enabled.
The existing `--wl-focus-ring` and `--wl-focus-ring-danger` tokens remain available.
Use `--wl-focus-color` and `--wl-focus-invalid-color` to customize the field indicators.

The compact date picker and autocomplete now use the compact field height throughout.
See the [alignment comparison](guide/text-alignment.md) for the measured changes.
Recheck any hard-coded row heights, line-height overrides and manual offsets
applied to inputs, tabs or tree selectors. Keep the package stylesheet imports
in their usual order.

## Optional additions

- Use `WlMeter` for a bounded reading. Pass `null` for missing data and `0` for zero.
  Set a descriptive `label`. When importing CSS per component, include
  `legato-ui/styles/components/meter.css`. The base stylesheet already includes it.
- Enable [stacked table rows](guide/responsive-table.md) on narrow containers with
  `responsive="stack"`. Existing tables retain their layout.
- Add [slider zones](guide/slider-zones.md) with textual labels for each interval.
  `fromPercent` in `legato-ui/utils` maps a percentage back to the original range.
- Opt into the [animated selection indicator](guide/active-indicator.md) on
  tabs, segmented controls or navigation menus. Reduced motion remains respected.
- Five new icon names are available via the existing registry and `WlIcon` API
  (`cpu`, `gpu`, `memory`, `drive`, `terminal`).
