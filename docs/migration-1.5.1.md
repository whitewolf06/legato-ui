# Upgrading to Legato UI 1.5.1

Update `legato-ui` and rebuild the styles you already import. No component,
model, token or import changes are required.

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
