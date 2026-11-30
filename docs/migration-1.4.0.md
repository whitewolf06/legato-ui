# Upgrading to Legato UI 1.4.0

1.4.0 is a compatible update from 1.3.0. Existing component imports,
`styles/base.css`, bundled theme paths and application CSS overrides continue
to work. The release includes the fixes that were prepared for 1.3.1.

## Themes deprecated until 2.0

The Playground and Theme Builder offer Legato (`legato`), Legato Dark
(`legato-dark`), Classic (`white`) and Classic Dark (`graphite`). Legato and
Legato Dark are the first-party defaults for the system preference.

| Frozen theme in 1.x | Recommended replacement |
| --- | --- |
| `gavia` | `legato` |
| `gavia-dark` | `legato-dark` |
| `newspaper` | `white` |

Frozen themes retain their identifiers, stylesheets, tokens and support in
`createWlTheme` throughout 1.x. New components use the existing semantic
values in those themes. Removal is planned for 2.0.0.

The Playground resolves old URLs, saved preferences and Theme Builder drafts
to the replacements listed above. Draft names and explicit color overrides
carry over. In a consumer app, choose the replacement explicitly and review
your own palette, typography, colors and contrast. The public default of
`useWlTheme()` is still Gavia and Gavia Dark in 1.x. Use the
[theming guide](guide/theming.md#reactive-theme-preferences) to configure a
different pair.

## Optional changes for existing applications

- Review custom semantic color overrides, including `--wl-info-text` and
  `--wl-info-soft`. The Legato themes use blue for information, amber for
  warnings and cherry red for destructive actions.
- `WlMultiSelect` marks selected options with a checkmark and shows keyboard
  focus separately. Use the `option` slot to render custom rows.
- Use [selective CSS imports](guide/getting-started.md#selective-css-imports)
  for entry points that render only a few components.
- If you use `wl-type-scale`, review controls at sm, md and lg with your
  own typography values. The small role is capped below the control role and
  lg scales from the control role.
- Use the opt-in `virtual` option for fixed-height rows in large Select,
  MultiSelect and Autocomplete lists. Keep unusual option content at its
  configured row height. `WlVirtualList` exposes indexed scrolling for other
  collection layouts.
- Use `WlDataTable` when you need advanced sorting, selection, column controls
  and row virtualization. `WlTable` keeps its existing API and adds optional
  density, row expansion and sticky columns.

For custom SSR, continue to embed collected Vue Teleports in your server
HTML. Open Dialog and Drawer hydrate in their source branch before moving
to the overlay container. Keep the server and client initial visibility the
same.
