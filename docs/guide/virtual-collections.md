# Virtual collections

Use `WlVirtualList` for long lists and `WlDataTable` for tabular data with selection, resizing, sorting or expandable details. Both use fixed-height rows in virtual mode. Set the item or row height to fit the content at the text size your application supports.

## Lists

Pass `items`, `itemHeight` and an `itemKey` that stays with each record when the list changes order. Set `height` in pixels or CSS units to size the scroll area. The default slot receives `{ item, index, start, size }`, with a zero-based index and pixel measurements. The exposed methods `scrollToIndex(index, { align })` and `scrollToOffset(offset)` scroll that area. Index alignment supports `auto`, `start`, `center` and `end`.

The default `list` role uses native scrolling. For a custom `listbox`, provide its keyboard and selection behavior in the application. The rendered items expose their positions and the size of the full list.

## Selects and autocomplete

`WlSelect`, `WlMultiSelect` and `WlAutocomplete` render all options by default. Pass `virtual` for large collections or set `:virtual="{ itemHeight: 36, overscan: 4 }"` to tune the number and height of rendered rows. Options and group headings share the same fixed height. The existing keyboard and filtering behavior applies to the full set of matching options, and only mounted options can be active descendants.

## Tables

`WlTable` adds `density`, `striped` and optional details. Set `expandable`, bind `v-model:expanded` and supply the `expansion` slot. Use `sticky` with column widths to set sticky column edges within the application's scrolling container. The `footer` slot accepts native table rows. `rowClick` reports the row and pointer event outside interactive descendants. Keep interactive row actions available through links or buttons.

`WlDataTable` takes the same typed column and row concepts and supports `pinned`, `v-model:sort`, `v-model:selection`, `v-model:expanded`, `v-model:hiddenColumns` and `v-model:columnWidths`. Bind the models your application needs to keep, such as sort entries for server requests and widths for user preferences. If you provide `sortFn`, it receives the rows and current sort state. Otherwise the table uses the supplied row order. In `multiSort` mode the order of the entries is their priority.

Enable column resizing with `resizableColumns`. Drag a resize handle or focus it and press Left or Right. Shift increases the step, and Home and End set the limits. Keep a stable `rowKey` across sorting and updates. Use `toolbar` for filters, `selection-bar` for bulk actions and `footer` for summary content.

Pass `virtual` to keep the DOM bounded. Use `:virtual="{ rowHeight: 44, overscan: 4 }"` to tune the window. Each expanded record adds a separate row of the same fixed height with internal scrolling. Details in a regular table grow with their content. The exposed `scrollToRow(index)` takes the position in the currently displayed row order.

## Custom rendering

Import `useWlVirtualizer` from `legato-ui/composables` when rendering custom markup. Pass a reactive item count, item height and scroll element. The result provides `virtualItems`, `totalSize`, and a half-open `range` whose `end` is exclusive. Before client measurement, the initial window uses `initialVisibleCount` plus overscan. Use the same values on the server and during hydration.
