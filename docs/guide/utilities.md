# Pure utilities

Import pure helpers from `legato-ui/utils`. They do not access Vue, the DOM,
storage or browser globals and can be used during SSR.

## Stable colors from names

`getWlColorFromString(name, palette?)` selects a color from an ordered palette.
It trims surrounding whitespace, normalizes the name to NFC and hashes Unicode
code points with 32-bit FNV-1a. The mapping is case-sensitive. The same name and
palette produce the same result on the server and client.

```ts
import {
  getWlColorFromString, WL_STRING_COLOR_PALETTE,
  type WlColorPalette
} from "legato-ui/utils";

const outline = getWlColorFromString("Anna Mikhailova");
const brandColors: WlColorPalette<"coral" | "indigo"> = ["coral", "indigo"];
const brandOutline = getWlColorFromString("Anna Mikhailova", brandColors);
```

The frozen default `WL_STRING_COLOR_PALETTE` references `--wl-blue-500`,
`--wl-green-500`, `--wl-amber-500` and `--wl-red-500` through CSS `var()` values.
Import the library styles explicitly to resolve those tokens, or pass your own
CSS colors. A supplied palette must not be empty; an empty palette throws
`RangeError`. A readonly custom palette retains its string-literal return type.

This is a decorative mapping, not a unique identifier or a contrast guarantee.
Keep a visible or accessible name and choose foreground/background contrast
separately. The Avatar example uses the color for an outline.

## Binary file sizes and locale overrides

`formatWlBytes(locale, bytes)` keeps its existing two-argument behavior: binary
steps of 1024, automatic units up to terabytes and Intl short unit labels and
number punctuation. Invalid, infinite and negative input becomes zero.

```ts
import { formatWlBytes, type WlByteFormatOptions } from "legato-ui/utils";

const automatic = formatWlBytes("en", 1536);
const options: WlByteFormatOptions = {
  maxUnit: "megabyte",
  unitLabels: { byte: "Б", kilobyte: "КБ", megabyte: "МБ" },
  decimalSeparator: ",",
  useGrouping: false,
  maximumFractionDigits: value => value >= 100 ? 0 : 1
};
formatWlBytes("en", 1536, options); // "1,5 КБ"
formatWlBytes("en", 1024 ** 3, options); // "1024 МБ"
```

The optional third argument does not change defaults. `maxUnit` accepts the
`WlByteUnit` names `byte`, `kilobyte`, `megabyte`, `gigabyte` and `terabyte`.
`unitLabels` replaces only specified unit labels; missing entries still use Intl.
Use custom labels such as `KiB` when your interface requires IEC notation.
`decimalSeparator` replaces decimal parts only, preserving grouping and unit
text. `maximumFractionDigits` accepts a number or a callback receiving the scaled
value and selected unit.

FileUpload uses this same formatter with its released 0.x locale labels and
decimal override, no grouping, the previous rounding and a megabyte cap.
The row slot's `size` and size-limit messages therefore keep the same contract.
Fractional limits below 1024 bytes retain their released raw decimal text, such
as `0.5 Б`, even when the locale requests a comma. This narrow compatibility
adapter does not change the pure formatter's rounding. Locale keys are not
removed by this consolidation.

## Collection windows and selection

```ts
import { createWlSelectionIndex, getWlVirtualRange, toggleWlSelection } from "legato-ui/utils"

const ids = Array.from({ length: 100_000 }, (_, i) => i)
const window = getWlVirtualRange({
  count: ids.length, itemHeight: 40, viewportHeight: 600, offset: 3200, overscan: 5
})
const visible = ids.slice(window.start, window.end)
const selected = [1, 80]
const index = createWlSelectionIndex(selected)
const marked = visible.filter(index.has)
const next = toggleWlSelection(selected, visible)
```

The half-open range includes overscan and clamps scroll offsets. The index is a snapshot. Rebuild it when the input changes. A key resolver such as `row => row.id` lets independent object instances represent the same record. Without a resolver, object identity matters. Numeric comparisons distinguish signed zero and match NaN. Toggle removes the group when every member is already selected, otherwise it appends missing members once, preserving previous selections. Supply only selectable rows for a filtered view. The functions accept readonly inputs and have no DOM or Vue dependency.

For a reactive container, use the existing adapter. It measures the viewport after mounting, disconnects its observer on unmount and supplies the same initial range on the server and client.

```ts
import { ref } from "vue"
import { useWlVirtualizer } from "legato-ui/composables"

const viewport = ref<HTMLElement | null>(null)
const rows = ref(Array.from({ length: 10_000 }, (_, id) => ({ id })))
const { range, virtualItems, totalSize, scrollToIndex } = useWlVirtualizer({
  container: viewport, count: () => rows.value.length, itemHeight: 40, overscan: 4
})
```

Bind the viewport ref to the scrolling element. Give an inner spacer the total height and position each visible record at its start offset. A fixed-height item must reserve the same height as the configured size. See [measurements and limitations](collection-performance.md).
