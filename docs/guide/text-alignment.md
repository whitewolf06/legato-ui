# Vertical alignment in controls

## What to measure

Compare the center of the line box with its own control first. A chip in a
multiselect has a different reference box from the entire field. A compact
picker and its attached button should have the same center. A line that moves
when text replaces a placeholder or when a tab becomes active is a layout bug.

For optical alignment, render each specimen twice with the same browser,
font and viewport. Wait for fonts, hide carets and disable motion. In the
second rendering set only the text fill to transparent, including placeholder
text. Compare pixels inside the label, ignoring differences below 26 on an
8-bit RGB channel. Compute the midpoint of the first and last changed rows,
including the final row. Measure the absolute distance to the control center
in CSS pixels, normalizing for the specimen scale. Also compare the
contrast-weighted mean row and inspect the actual text for clipping.
A short bounding box alone can indicate a clipped descender.

## Results for the 1.6.0 candidate

The comparison used the same markup before and after the alignment changes,
on Windows. It covered 42 control variants, short Cyrillic and Latin labels,
digits, icons, tags, placeholders and fixed-format fields. The reference
layout used three sizes and two densities where supported. Fixed examples
such as dates, counters and OTP digits repeat across the text samples.
Chromium also covered the other three active themes, Arial and CSS zoom
at 125% and 200% in selected combinations. The counts include these repeats.

| Engine | Paired samples | Mean absolute offset, before → after | Compact date fields |
| --- | ---: | ---: | ---: |
| Chromium | 10,080 | 0.79 → 0.72 px | 2.42 → 0.42 px |
| Firefox | 3,024 | 0.78 → 0.69 px | 3.00 → 0.33 px |
| WebKit | 3,024 | 0.82 → 0.74 px | 3.00 → 0.33 px |

In compact mode the date input previously shrank inside a taller frame.
The outer control and editor now share the same height variables.
Autocomplete uses that same compact scale. Tree selectors account for
both borders and inherit the field type size. Tabs reserve equal space
above and below the label, including when the indicator is static.

The tab correction centers the layout box in all three engines. Optical
results vary by engine. WebKit's mean for tab labels in this sample rose
from 0.83 to 1.00 px. Lowercase letters with descenders can still place
the visible ink below the center of a geometrically centered line.
A global shift would move all-cap labels and numbers too. The tests retain
the existing button, chip and select label placement. Avoid trimming the
line box of an ellipsized label without checking accented letters and
descenders against its overflow boundary.

## Regression checks

Use the size and density examples for DatePicker and Autocomplete and the
Tabs example in the Playground. The browser checks in
[control-alignment.spec.ts](../../apps/playground/e2e/control-alignment.spec.ts)
compare the centers and the density change. The numerical results above are
observations from this run. OS rasterization, font fallback and browser
versions affect glyph metrics, so the regression assertions use geometry.
Windows WebKit does not validate Safari on an Apple device or VoiceOver.
