<script setup lang="ts" generic="Row extends object = WlTableRow">
/** WlDataTable public component contract.
 * @since 1.4.0
 * @slot toolbar - Filters or actions above the table.
 * @slot selection-bar - Bulk actions for selected keys.
 * @slot caption - Caption associated with the table.
 * @slot header-<key> - Custom column heading.
 * @slot cell-<key> - Custom cell with row, value and selection context.
 * @slot expansion - Details for an expanded row.
 * @slot footer - Content across all columns after the last row.
 * @slot empty - Content when there are no rows.
 * @slot loading - Content while loading is active.
 */
import { computed, ref, watch } from "vue";
import type { WlVirtualScrollOptions } from "../composables/useWlVirtualizer";
import type { WlNoModelModifiers } from "../model-types";
import type { WlPt } from "../pt-types";
import type { WlDataTableColumn, WlDataTableSlots, WlDataTableSort, WlDataTableSortFn, WlTableRow, WlTableRowClick, WlTableRowKey, WlTableSelectionMode, WlTableSort } from "../table-types";
import type { WlDensity } from "../types";
import { useWlVirtualizer } from "../composables/useWlVirtualizer";
import { mergeWlAttrs, useWlLocale, useWlPt } from "../config";
import { formatWlLocaleText } from "../locale";
import { createTableKeyResolver, isTableControlClick, tableStickyStyles, tableWidth } from "../utils/table";
import { useWlHydrationId } from "../utils/useWlId";
import WlIcon from "./WlIcon.vue";

const props = defineProps<{
  /** All rows available to this table. Fetching and paging belong to the application. */
  value: readonly Row[];
  /** Typed field and virtual columns. */
  columns: readonly WlDataTableColumn<NoInfer<Row>>[];
  /** Field or callback returning the stable key of each row. */
  rowKey?: WlTableRowKey<NoInfer<Row>>;
  /** Accessible name of the table. */
  ariaLabel?: string;
  /** Caption associated with the table. */
  caption?: string;
  /** Loading state supplied by the application. */
  loading?: boolean;
  /** Text shown when there are no rows. */
  emptyMessage?: string;
  /** Selection behavior. The model stores row keys in both modes. */
  selectionMode?: WlTableSelectionMode;
  /** Keep multiple sort entries in priority order. */
  multiSort?: boolean;
  /** Optional local sorting callback. Otherwise rows render in supplied order. */
  sortFn?: WlDataTableSortFn<NoInfer<Row>>;
  /** Let users resize columns using a pointer or keyboard. */
  resizableColumns?: boolean;
  /** Render fixed-height data rows and separate fixed-height detail rows. */
  virtual?: boolean | { rowHeight?: number; overscan?: number };
  /** Scroll viewport height in pixels or as a CSS length. Virtual tables default to 360px. */
  height?: string | number;
  /** Keep column headers at the top of the scroll area. Always on for virtual tables. */
  stickyHeader?: boolean;
  /** Cell padding density. */
  density?: WlDensity;
  /** Alternate the background of data rows. */
  striped?: boolean;
  /** Attributes of internal Legato UI elements. */
  pt?: WlPt<"dataTable">;
  sortModifiers?: WlNoModelModifiers;
  selectionModifiers?: WlNoModelModifiers;
  expandedModifiers?: WlNoModelModifiers;
  hiddenColumnsModifiers?: WlNoModelModifiers;
  columnWidthsModifiers?: WlNoModelModifiers;
}>();

const emit = defineEmits<{
  /** Pointer click on a row outside its interactive controls. */
  rowClick: [detail: WlTableRowClick<Row>];
}>();
/** Active sort entries. Paired with update:sort. */
const sort = defineModel<WlDataTableSort, never>("sort", { default: null });
/** Stable selected row keys. Paired with update:selection. */
const selection = defineModel<PropertyKey[], never>("selection", { default: () => [] });
/** Stable expanded row keys. Paired with update:expanded. */
const expanded = defineModel<PropertyKey[], never>("expanded", { default: () => [] });
/** Hidden column keys. Paired with update:hiddenColumns. */
const hiddenColumns = defineModel<string[], never>("hiddenColumns", { default: () => [] });
/** Column widths in pixels, keyed by column. Paired with update:columnWidths. */
const columnWidths = defineModel<Record<string, number>, never>("columnWidths", { default: () => ({}) });
const slots = defineSlots<WlDataTableSlots<Row>>();

type Column = WlDataTableColumn<NoInfer<Row>>;
type Entry = { row: Row; index: number; key: PropertyKey; expansionKey?: symbol };
type Line = { entry: Entry; kind: "row" | "expansion"; position: number };
const locale = useWlLocale();
const section = useWlPt("dataTable", computed(() => props.pt));
const uid = useWlHydrationId();
const viewport = ref<HTMLElement | null>(null);
const header = ref<HTMLTableSectionElement | null>(null);
const headerHeight = ref(0);
watch(header, (element, _, cleanup) => {
  if (!element) return;
  const measure = () => {
    headerHeight.value = element.offsetHeight;
  };
  measure();
  const observer = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(measure);
  observer?.observe(element);
  cleanup(() => observer?.disconnect());
}, { flush: "post" });

const minimumWidth = 64;
const maximumWidth = 1200;
const controlWidth = "2.75rem";
const expandable = computed(() => Boolean(slots.expansion));
const visibleColumns = computed(() => {
  const hidden = new Set(hiddenColumns.value);
  const visible = props.columns.filter((column) => !hidden.has(column.key));
  return [
    ...visible.filter((column) => sideOf(column) === "start"),
    ...visible.filter((column) => !sideOf(column)),
    ...visible.filter((column) => sideOf(column) === "end")
  ];
});
const fixedLayout = computed(() => Boolean(props.resizableColumns || visibleColumns.value.some((column) => sideOf(column))));
const startPinned = computed(() => visibleColumns.value.some((column) => sideOf(column) === "start"));
const controlCount = computed(() => Number(Boolean(props.selectionMode)) + Number(expandable.value));
const columnCount = computed(() => Math.max(1, visibleColumns.value.length + controlCount.value));
const tableSize = computed(() => fixedLayout.value
  ? `calc(${[`${controlCount.value * 2.75}rem`, ...visibleColumns.value.map(widthOf)].join(" + ")})`
  : undefined);
const sticky = computed(() => tableStickyStyles(visibleColumns.value, sideOf, widthOf, `${controlCount.value * 2.75}rem`));

const sortEntries = computed<readonly WlTableSort[]>(() => !sort.value ? [] : "key" in sort.value ? [sort.value] : sort.value);
const sortedRows = computed(() => props.sortFn && sort.value && sortEntries.value.length
  ? props.sortFn(props.value, sort.value)
  : props.value);
const resolveKeys = createTableKeyResolver("WlDataTable");
const entries = computed<Entry[]>((previous) => {
  const keyOf = resolveKeys<Row>(props.rowKey, Boolean(props.selectionMode || expandable.value));
  const expansionKeys = expandable.value ? new Map(previous?.map(({ key, expansionKey }) => [key, expansionKey])) : undefined;
  return sortedRows.value.map((row, index) => {
    const key = keyOf(row, index);
    if (!expansionKeys) return { row, index, key };
    return { row, index, key, expansionKey: expansionKeys.get(key) ?? Symbol() };
  });
});
const selectedKeys = computed(() => new Set(selection.value));
const availableKeys = computed(() => new Set(entries.value.map((entry) => entry.key)));
const selectedCount = computed(() => [...selectedKeys.value].filter((key) => availableKeys.value.has(key)).length);
const allSelected = computed(() => availableKeys.value.size > 0 && selectedCount.value === availableKeys.value.size);
const partlySelected = computed(() => selectedCount.value > 0 && !allSelected.value);
const expandedKeys = computed(() => new Set(expanded.value));
const lineIndex = computed(() => {
  if (!expandable.value || !expandedKeys.value.size) return undefined;
  const lines: Line[] = [];
  const rows: number[] = [];
  for (const entry of entries.value) {
    rows.push(lines.length);
    lines.push({ entry, kind: "row", position: lines.length });
    if (expandable.value && expandedKeys.value.has(entry.key)) lines.push({ entry, kind: "expansion", position: lines.length });
  }
  return { lines, rows };
});
const lineCount = computed(() => lineIndex.value?.lines.length ?? entries.value.length);
const virtual = computed(() => Boolean(props.virtual));
const virtualSettings = computed(() => typeof props.virtual === "object" ? props.virtual : undefined);
const rowHeight = computed(() => {
  const height = virtualSettings.value?.rowHeight;
  return height !== undefined && Number.isFinite(height) ? Math.max(28, height) : 44;
});
const viewportHeight = computed(() => tableWidth(props.height ?? (virtual.value ? 360 : undefined)));
const { range, totalSize, scrollToIndex } = useWlVirtualizer({
  count: lineCount,
  container: () => virtual.value ? viewport.value : null,
  itemHeight: rowHeight,
  overscan: () => virtualSettings.value?.overscan,
  initialVisibleCount: () => Math.ceil((typeof props.height === "number" ? props.height : 360) / rowHeight.value),
  viewportInset: headerHeight
});
const visibleLines = computed<Line[]>(() => {
  const detail = lineIndex.value;
  const { start, end } = virtual.value ? range.value : { start: 0, end: lineCount.value };
  if (detail) return detail.lines.slice(start, end);
  return entries.value.slice(start, end).map((entry) => ({ entry, kind: "row", position: entry.index }));
});
const paddingStart = computed(() => range.value.start * rowHeight.value);
const paddingEnd = computed(() => totalSize.value - range.value.end * rowHeight.value);
const accessibilityRowCount = computed(() => 1 + lineCount.value + Number(Boolean(slots.footer))
  + Number(entries.value.length === 0 && !props.loading));

function sideOf(column: Column) {
  return column.pinned ?? column.sticky;
}
function widthOf(column: Column): string | undefined {
  const width = columnWidths.value[column.key];
  if (width !== undefined && Number.isFinite(width) && width > 0) return `${width}px`;
  return tableWidth(column.width) ?? (fixedLayout.value ? "10rem" : undefined);
}
function fieldValue(row: Row, key: string): unknown {
  return (row as WlTableRow)[key];
}
function directionOf(column: Column) {
  return sortEntries.value.find((entry) => entry.key === column.key)?.direction ?? null;
}
function sortLabel(column: Column): string {
  const direction = directionOf(column);
  const label = direction === "asc" ? locale.value.sortDescending : direction === "desc" ? locale.value.clearSort : locale.value.sortAscending;
  return formatWlLocaleText(label, { column: column.label });
}
function toggleSort(column: Column): void {
  if (!column.sortable || props.loading) return;
  const direction = directionOf(column);
  const next = direction === "desc" ? null : { key: column.key, direction: direction === "asc" ? "desc" : "asc" } as const;
  if (!props.multiSort) {
    sort.value = next;
    return;
  }
  const position = sortEntries.value.findIndex((entry) => entry.key === column.key);
  const entries = [...sortEntries.value];
  if (position < 0 && next) entries.push(next);
  else entries.splice(position, 1, ...(next ? [next] : []));
  sort.value = entries.length ? entries : null;
}
function toggleSelection(key: PropertyKey): void {
  if (props.loading || !props.selectionMode) return;
  if (props.selectionMode === "single") selection.value = [key];
  else if (selectedKeys.value.has(key)) selection.value = selection.value.filter((value) => value !== key && !Object.is(value, key));
  else selection.value = [...selection.value, key];
}
function toggleAll(): void {
  if (props.loading) return;
  selection.value = allSelected.value
    ? selection.value.filter((key) => !availableKeys.value.has(key))
    : [...new Set([...selection.value, ...availableKeys.value])];
}
function clearSelection(): void {
  selection.value = [];
}
function toggleExpanded(key: PropertyKey): void {
  if (props.loading) return;
  expanded.value = expandedKeys.value.has(key)
    ? expanded.value.filter((value) => value !== key && !Object.is(value, key))
    : [...expanded.value, key];
}
function expansionId(index: number): string {
  return `wl-data-table-expansion-${uid}-${index}`;
}
function renderedExpansion(line: Line): string | undefined {
  if (!expandedKeys.value.has(line.entry.key) || (virtual.value && line.position + 1 >= range.value.end)) return undefined;
  return expansionId(line.entry.index);
}
function clickRow(entry: Entry, event: MouseEvent): void {
  if (!props.loading && !isTableControlClick(event)) emit("rowClick", { row: entry.row, index: entry.index, key: entry.key, event });
}
function setWidth(key: string, width: number): void {
  columnWidths.value = { ...columnWidths.value, [key]: Math.round(Math.max(minimumWidth, Math.min(maximumWidth, width))) };
}
function resizeDirection(handle: HTMLElement): number {
  return getComputedStyle(handle).direction === "rtl" ? -1 : 1;
}
let resize: { key: string; pointerId: number; start: number; width: number; direction: number } | undefined;
function beginResize(column: Column, event: PointerEvent): void {
  const handle = event.currentTarget as HTMLElement;
  if (props.loading || event.button !== 0 || !handle.parentElement) return;
  resize = {
    key: column.key,
    pointerId: event.pointerId,
    start: event.clientX,
    width: handle.parentElement.getBoundingClientRect().width,
    direction: resizeDirection(handle)
  };
  handle.setPointerCapture?.(event.pointerId);
}
function moveResize(event: PointerEvent): void {
  if (resize?.pointerId !== event.pointerId) return;
  setWidth(resize.key, resize.width + (event.clientX - resize.start) * resize.direction);
}
function endResize(event: PointerEvent): void {
  if (resize?.pointerId === event.pointerId) resize = undefined;
}
function resizeWithKeyboard(column: Column, event: KeyboardEvent): void {
  const handle = event.currentTarget as HTMLElement;
  if (props.loading || !handle.parentElement || !["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
  event.preventDefault();
  const width = handle.parentElement.getBoundingClientRect().width || columnWidths.value[column.key] || 160;
  const offset = (event.key === "ArrowRight" ? 1 : -1) * (event.shiftKey ? 24 : 8) * resizeDirection(handle);
  setWidth(column.key, event.key === "Home" ? minimumWidth : event.key === "End" ? maximumWidth : width + offset);
}
function scrollToRow(index: number, options?: WlVirtualScrollOptions): void {
  if (entries.value.length === 0 || !Number.isFinite(index)) return;
  const row = Math.max(0, Math.min(Math.floor(index), entries.value.length - 1));
  if (virtual.value) scrollToIndex(lineIndex.value?.rows[row] ?? row, options);
  else viewport.value?.querySelector(`[data-row-index="${row}"]`)?.scrollIntoView({ block: "nearest" });
}

defineExpose<{ scrollToRow(index: number, options?: WlVirtualScrollOptions): void }>({ scrollToRow });
</script>

<template>
  <div
    v-bind="section('root')"
    class="wl-table wl-data-table"
    data-wl="data-table"
    :data-wl-uid="uid"
    :data-density="density"
    :aria-busy="loading || undefined"
  >
    <div v-if="slots.toolbar" v-bind="section('toolbar')" class="wl-data-table__toolbar"><slot name="toolbar"></slot></div>
    <div v-if="slots['selection-bar'] && selection.length" v-bind="section('selectionBar')" class="wl-data-table__selection-bar">
      <slot name="selection-bar" :selected-keys="selection" :clear="clearSelection"></slot>
    </div>
    <div
      ref="viewport"
      v-bind="section('viewport')"
      class="wl-data-table__viewport"
      :tabindex="viewportHeight || fixedLayout ? 0 : undefined"
      :style="{ height: viewportHeight }"
    >
      <table
        v-bind="mergeWlAttrs(section('table'), ariaLabel !== undefined ? { 'aria-label': ariaLabel } : {})"
        class="wl-table__table wl-data-table__table"
        :data-fixed="fixedLayout || undefined"
        :data-virtual="virtual || undefined"
        :style="{ width: tableSize, '--wl-data-row-height': `${rowHeight}px` }"
        :aria-rowcount="virtual ? accessibilityRowCount : undefined"
      >
        <caption v-if="caption !== undefined || slots.caption" v-bind="section('caption')" class="wl-table__caption">
          <slot name="caption">{{ caption }}</slot>
        </caption>
        <colgroup>
          <col v-if="selectionMode" :style="{ width: controlWidth }" />
          <col v-if="expandable" :style="{ width: controlWidth }" />
          <col v-for="column in visibleColumns" :key="column.key" :style="{ width: widthOf(column) }" />
        </colgroup>
        <thead
          ref="header"
          v-bind="section('thead')"
          class="wl-table__head"
          :class="{ 'wl-table__head--sticky': stickyHeader || virtual }"
        >
          <tr :aria-rowindex="virtual ? 1 : undefined">
            <th
              v-if="selectionMode"
              v-bind="section('selectionHeader')"
              class="wl-table__th wl-table__selection"
              scope="col"
              :data-sticky="startPinned ? 'start' : undefined"
              :style="{ insetInlineStart: startPinned ? '0px' : undefined }"
            >
              <input
                v-if="selectionMode === 'multiple'"
                v-bind="section('selectionInput')"
                type="checkbox"
                :aria-label="locale.selectAllRows"
                :checked="allSelected"
                :indeterminate="partlySelected"
                :aria-checked="partlySelected ? 'mixed' : allSelected"
                :disabled="loading || entries.length === 0"
                @change="toggleAll"
              />
            </th>
            <th
              v-if="expandable"
              v-bind="section('expansionHeader')"
              class="wl-table__th wl-table__disclosure"
              scope="col"
              :aria-label="locale.expandRowColumn"
              :data-sticky="startPinned ? 'start' : undefined"
              :style="{ insetInlineStart: startPinned ? selectionMode ? controlWidth : '0px' : undefined }"
            ></th>
            <th
              v-for="column in visibleColumns"
              :key="column.key"
              v-bind="section('headerCell')"
              class="wl-table__th wl-data-table__th"
              scope="col"
              :class="{ 'wl-table__cell--num': column.numeric }"
              :data-sticky="sideOf(column)"
              :style="{ textAlign: column.align, ...sticky.get(column.key) }"
              :aria-sort="sortEntries[0]?.key === column.key
                ? (sortEntries[0].direction === 'asc' ? 'ascending' : 'descending')
                : undefined"
            >
              <button
                v-if="column.sortable"
                v-bind="section('sortButton')"
                type="button"
                class="wl-table__sort"
                :disabled="loading"
                :aria-label="sortLabel(column)"
                @click="toggleSort(column)"
              >
                <slot
                  :name="`header-${column.key}`"
                  :column="column"
                  :sort="sort"
                  :direction="directionOf(column)"
                >{{ column.label }}</slot>
                <span aria-hidden="true">{{ directionOf(column) === 'asc' ? '↑' : directionOf(column) === 'desc' ? '↓' : '↕' }}</span>
              </button>
              <slot
                v-else
                :name="`header-${column.key}`"
                :column="column"
                :sort="sort"
                :direction="directionOf(column)"
              >{{ column.label }}</slot>
              <button
                v-if="resizableColumns"
                v-bind="section('resizeHandle')"
                type="button"
                class="wl-data-table__resize"
                :aria-label="formatWlLocaleText(locale.resizeColumn, { column: column.label })"
                :disabled="loading"
                @pointerdown="beginResize(column, $event)"
                @pointermove="moveResize"
                @pointerup="endResize"
                @pointercancel="endResize"
                @lostpointercapture="endResize"
                @keydown="resizeWithKeyboard(column, $event)"
              ></button>
            </th>
          </tr>
        </thead>
        <tbody v-bind="section('tbody')" class="wl-table__body">
          <tr v-if="virtual && paddingStart > 0" aria-hidden="true">
            <td class="wl-data-table__spacer" :colspan="columnCount" :style="{ height: `${paddingStart}px` }"></td>
          </tr>
          <template v-for="line in visibleLines" :key="line.kind === 'row' ? line.entry.key : line.entry.expansionKey">
            <!-- Interactive cells supply keyboard access. Row click is a pointer convenience. -->
            <!-- eslint-disable-next-line vuejs-accessibility/click-events-have-key-events -->
            <tr
              v-if="line.kind === 'row'"
              v-bind="section('bodyRow')"
              class="wl-table__row"
              :aria-rowindex="virtual ? line.position + 2 : undefined"
              :data-row-index="line.entry.index"
              :aria-selected="selectionMode ? selectedKeys.has(line.entry.key) : undefined"
              :data-selected="selectionMode ? selectedKeys.has(line.entry.key) : undefined"
              :data-stripe="striped && line.entry.index % 2 === 1 ? '' : undefined"
              @click="clickRow(line.entry, $event)"
            >
              <td
                v-if="selectionMode"
                v-bind="section('selectionCell')"
                class="wl-table__td wl-table__selection"
                :data-sticky="startPinned ? 'start' : undefined"
                :style="{ insetInlineStart: startPinned ? '0px' : undefined }"
              >
                <input
                  v-bind="section('selectionInput')"
                  :type="selectionMode === 'multiple' ? 'checkbox' : 'radio'"
                  :name="selectionMode === 'single' ? `wl-data-table-selection-${uid}` : undefined"
                  :checked="selectedKeys.has(line.entry.key)"
                  :disabled="loading"
                  :aria-label="formatWlLocaleText(
                    locale.selectRow,
                    { row: line.entry.index + 1 }
                  )"
                  @change="toggleSelection(line.entry.key)"
                />
              </td>
              <td
                v-if="expandable"
                v-bind="section('expansionToggleCell')"
                class="wl-table__td wl-table__disclosure"
                :data-sticky="startPinned ? 'start' : undefined"
                :style="{ insetInlineStart: startPinned ? selectionMode ? controlWidth : '0px' : undefined }"
              >
                <button
                  v-bind="section('expansionToggle')"
                  type="button"
                  class="wl-table__expand"
                  :aria-label="formatWlLocaleText(
                    expandedKeys.has(line.entry.key) ? locale.collapseRow : locale.expandRow,
                    { row: line.entry.index + 1 }
                  )"
                  :aria-expanded="expandedKeys.has(line.entry.key)"
                  :aria-controls="renderedExpansion(line)"
                  :disabled="loading"
                  @click="toggleExpanded(line.entry.key)"
                ><WlIcon :name="expandedKeys.has(line.entry.key) ? 'chevron-down' : 'chevron-right'" :size="16" /></button>
              </td>
              <td
                v-for="column in visibleColumns"
                :key="column.key"
                v-bind="section('bodyCell')"
                class="wl-table__td wl-data-table__td"
                :class="{ 'wl-table__cell--num': column.numeric }"
                :data-sticky="sideOf(column)"
                :style="{ textAlign: column.align, ...sticky.get(column.key) }"
              >
                <div v-bind="section('cellContent')" class="wl-data-table__cell-content">
                  <slot
                    :name="`cell-${column.key}`"
                    :row="line.entry.row"
                    :row-index="line.entry.index"
                    :row-key="line.entry.key"
                    :value="fieldValue(line.entry.row, column.key)"
                    :selected="selectedKeys.has(line.entry.key)"
                  >{{ fieldValue(line.entry.row, column.key) }}</slot>
                </div>
              </td>
            </tr>
            <tr
              v-else
              v-bind="section('expansionRow')"
              class="wl-table__expansion"
              :aria-rowindex="virtual ? line.position + 2 : undefined"
            >
              <td
                :id="expansionId(line.entry.index)"
                v-bind="section('expansionCell')"
                class="wl-table__td wl-data-table__detail"
                :colspan="columnCount"
              >
                <div v-bind="section('expansionContent')" class="wl-data-table__expansion-content" :tabindex="virtual ? 0 : undefined">
                  <slot
                    name="expansion"
                    :row="line.entry.row"
                    :row-index="line.entry.index"
                    :row-key="line.entry.key"
                  ></slot>
                </div>
              </td>
            </tr>
          </template>
          <tr v-if="virtual && paddingEnd > 0" aria-hidden="true">
            <td class="wl-data-table__spacer" :colspan="columnCount" :style="{ height: `${paddingEnd}px` }"></td>
          </tr>
          <tr v-if="entries.length === 0 && !loading" v-bind="section('emptyMessage')" :aria-rowindex="virtual ? 2 : undefined">
            <td v-bind="section('emptyMessageCell')" class="wl-table__empty-cell" :colspan="columnCount">
              <slot name="empty">{{ emptyMessage ?? locale.noData }}</slot>
            </td>
          </tr>
        </tbody>
        <tfoot v-if="slots.footer" v-bind="section('footer')">
          <tr :aria-rowindex="virtual ? accessibilityRowCount : undefined">
            <td class="wl-table__td" :colspan="columnCount">
              <slot name="footer"></slot>
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
    <div v-if="loading" v-bind="section('mask')" class="wl-table__mask">
      <slot name="loading"><span
        v-bind="section('loadingIcon')"
        class="wl-table__loading"
        role="status"
        :aria-label="locale.loading"
      ></span></slot>
    </div>
  </div>
</template>
