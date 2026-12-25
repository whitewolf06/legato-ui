# Upgrading to Legato UI 1.7.0

## WlColorPicker

Update `legato-ui` and rebuild your existing stylesheet imports. Keep the
same `v-model`. The picker still emits lowercase `#rrggbb` by default and
`#rrggbbaa` with `alpha`. The HEX field retains its form name, label and
native attributes.

The field now displays the color sample and HEX value in one row. Open it
to adjust saturation and brightness in the square, hue on the right and
optional opacity below. The gradient is enabled by default.

```vue
<WlColorPicker v-model="color" alpha />
```

Pass `:custom="false"` to keep only the swatches and HEX entry without the
gradient. Pass `:swatches="[]"` to hide presets.

The panel mounts in `body` while open. If your styles rely on descendants of
the field, target the panel or gradient through `pt.panel` or `pt.plane`.
The `grid`, `swatch` and channel sections now live in the panel. In interaction
tests, open the picker before querying these controls and use the trigger's
`aria-controls` to locate the panel.
