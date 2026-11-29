<script setup lang="ts" generic="Row extends object = WlTableRow">
/** WlTable public component contract.
 * @since 0.1.0
 * @slot default - Custom table content when columns are absent.
 * @slot caption - Custom caption content.
 * @slot header-<key> - Custom header-<key> content.
 * @slot cell-<key> - Scope { row: Row, value: Row[key] }; virtual columns have value: unknown.
 * @slot empty - Custom content for an empty table.
 * @slot loading - Content displayed while application work is pending.
 * @slot expansion - Content of an expanded row.
 * @slot footer - Footer rows and cells.
 */
import { computed } from "vue";
import type { WlNoModelModifiers } from "../model-types";
import type { WlPt } from "../pt-types";
import type { WlTableColumn, WlTableRow, WlTableRowClass, WlTableRowClick, WlTableRowKey, WlTableSelectionMode, WlTableSlots, WlTableSort, WlTableSortFn } from "../table-types";
import type { WlDensity } from "../types";
import { mergeWlAttrs, useWlLocale, useWlPt } from "../config";
import { formatWlLocaleText } from "../locale";
import { isWlDevelopment } from "../utils/development";
import { isTableControlClick, isTableKey, tableRowKey, tableStickyStyles, tableWidth } from "../utils/table";
import { useWlHydrationId } from "../utils/useWlId";
import WlIcon from "./WlIcon.vue";

const props = withDefaults(defineProps<{
  /**
   * Readonly Row extends object list; interfaces without an index signature are supported.
   * @default []
   */
  value?: readonly Row[];
  /**
   * readonly WlTableColumn<Row>[] validates row field keys. For a virtual column (actions), explicitly set kind:
   * "virtual". Without columns, the default slot is used.
   */
  columns?: readonly WlTableColumn<NoInfer<Row>>[];
  /** Field or callback resolving stable row identity across sorting and reordering. */
  rowKey?: WlTableRowKey<NoInfer<Row>>;
  /** Additional CSS classes, or a resolver returning classes for each row. */
  rowClass?: WlTableRowClass<NoInfer<Row>>;
  /** Visible table caption associated with the table. */
  caption?: string;
  /** Accessible name when an external label is not referenced. */
  ariaLabel?: string;
  /**
   * Keep table column headers visible within a scrolling container.
   * @default false
   */
  stickyHeader?: boolean;
  /** Modifier contract for sort state; built-in modifiers are unsupported. */
  sortModifiers?: WlNoModelModifiers;
  /** Modifier contract for selected keys; built-in modifiers are unsupported. */
  selectionModifiers?: WlNoModelModifiers;
  /** Application sorting callback receiving readonly rows and returning their desired order. */
  sortFn?: WlTableSortFn<NoInfer<Row>>;
  /** Enable single or multiple row selection; the selection model stores row keys. */
  selectionMode?: WlTableSelectionMode;
  /** Vertical padding used by header and body cells. */
  density?: WlDensity;
  /** Alternate the background of data rows. */
  striped?: boolean;
  /** Show a disclosure control and render the expansion slot for expanded keys. */
  expandable?: boolean;
  /** Modifier contract for expanded row keys. */
  expandedModifiers?: WlNoModelModifiers;
  /**
   * Loading state.
   * @default false
   */
  loading?: boolean;
  /**
   * Empty-state text.
   * Defaults to WlConfig.locale.noData (English when unconfigured).
   * @default undefined
   */
  emptyMessage?: string;
  /** Attributes of internal Legato UI elements. */
  pt?: WlPt<"table">;
}>(), {
  value: () => [], columns: undefined, stickyHeader: false, loading: false
});

const emit = defineEmits<{
  /** Pointer click on the row outside its interactive controls. */
  rowClick: [detail: WlTableRowClick<Row>];
}>();
/** Selected sort key/direction, or null for unsorted rows.
 * Paired with update:sort.
 * @default null
 */
const sort = defineModel<WlTableSort | null, never>("sort", { default: null });
/** Selected stable row keys.
 * Paired with update:selection.
 * @default []
 */
const selection = defineModel<PropertyKey[], never>("selection", { default: () => [] });
/** Stable keys of expanded rows. Paired with update:expanded. */
const expanded = defineModel<PropertyKey[], never>("expanded", { default: () => [] });
const slots = defineSlots<WlTableSlots<Row>>();
const locale = useWlLocale();
const section = useWlPt("table", computed(() => props.pt));
const uid = useWlHydrationId();
const selectionName = `wl-table-selection-${uid}`;
let warnedMissingKey = false;
let warnedInvalidKey = false;

const rows = computed(() => props.sortFn && sort.value ? props.sortFn(props.value, sort.value) : props.value);
const entries = computed(() => {
  if (isWlDevelopment() && props.selectionMode && props.rowKey === undefined && !warnedMissingKey) {
    warnedMissingKey = true;
    console.warn("WlTable: provide rowKey to preserve row selection when rows are reordered or removed.");
  }
  return rows.value.map((row, index) => ({ row, index, key: keyOf(row, index) }));
});
const selectedKeys = computed(() => new Set(selection.value));
const currentKeys = computed(() => [...new Set(entries.value.map((entry) => entry.key))]);
const selectedCount = computed(() => currentKeys.value.filter((key) => selectedKeys.value.has(key)).length);
const allSelected = computed(() => currentKeys.value.length > 0 && selectedCount.value === currentKeys.value.length);
const partlySelected = computed(() => selectedCount.value > 0 && !allSelected.value);
const expandedKeys = computed(() => new Set(expanded.value));
const columnCount = computed(() => (props.columns?.length ?? 0) + Number(Boolean(props.selectionMode)) + Number(Boolean(props.expandable)));
const stickyStyles = computed(() => tableStickyStyles(props.columns ?? [], (column) => column.sticky, (column) => column.width,
  `${(Number(Boolean(props.selectionMode)) + Number(Boolean(props.expandable))) * 2.75}rem`));

function keyOf(row: Row, index: number): PropertyKey {
  const key = tableRowKey(props.rowKey, row, index);
  if (isTableKey(key)) return key;
  if (isWlDevelopment() && !warnedInvalidKey) {
    warnedInvalidKey = true;
    console.warn("WlTable: rowKey must resolve to a string, number or symbol; using the row index for invalid keys.");
  }
  return index;
}
function widthOf(col: WlTableColumn): string | undefined {
  return tableWidth(col.width) ?? (col.sticky ? "10rem" : undefined);
}
function valueOf(row: Row, key: string): unknown {
  return (row as WlTableRow)[key];
}
function classOf(row: Row, index: number) {
  return typeof props.rowClass === "function" ? props.rowClass(row, index) : props.rowClass;
}
function directionOf(column: WlTableColumn) {
  return sort.value?.key === column.key ? sort.value.direction : null;
}
function sortLabel(column: WlTableColumn): string {
  const direction = directionOf(column);
  const label = direction === "asc"
    ? locale.value.sortDescending
    : direction === "desc" ? locale.value.clearSort : locale.value.sortAscending;
  return formatWlLocaleText(label, { column: column.label });
}
function toggleSort(column: WlTableColumn): void {
  if (!column.sortable || props.loading) return;
  const current = directionOf(column);
  sort.value = current === "desc" ? null : { key: column.key, direction: current === "asc" ? "desc" : "asc" };
}
function selectRow(key: PropertyKey): void {
  if (!props.selectionMode || props.loading) return;
  if (props.selectionMode === "single") selection.value = [key];
  else selection.value = selectedKeys.value.has(key)
    ? selection.value.filter((value) => value !== key && !Object.is(value, key))
    : [...selection.value, key];
}
function selectAll(): void {
  if (props.loading || props.selectionMode !== "multiple") return;
  selection.value = allSelected.value
    ? selection.value.filter((key) => !currentKeys.value.includes(key))
    : [...new Set([...selection.value, ...currentKeys.value])];
}
function toggleExpanded(key: PropertyKey): void {
  expanded.value = expandedKeys.value.has(key)
    ? expanded.value.filter((value) => value !== key && !Object.is(value, key))
    : [...expanded.value, key];
}
function expansionId(index: number): string {
  return `wl-table-expansion-${uid}-${index}`;
}
function clickRow(entry: { row: Row; index: number; key: PropertyKey }, event: MouseEvent): void {
  if (!props.loading && !isTableControlClick(event)) emit("rowClick", { ...entry, event });
}
</script>

<template>
  <div
    v-bind="section('root')"
    class="wl-table"
    data-wl="table"
    :data-wl-uid="uid"
    :data-density="density"
    :data-striped="striped || undefined"
    :aria-busy="loading || undefined"
  >
    <slot v-if="!columns || columns.length === 0"></slot>
    <table
      v-else
      v-bind="mergeWlAttrs(section('table'), ariaLabel !== undefined ? { 'aria-label': ariaLabel } : {})"
      class="wl-table__table"
      :aria-busy="loading || undefined"
    >
      <caption v-if="caption !== undefined || slots.caption" v-bind="section('caption')" class="wl-table__caption">
        <slot name="caption">{{ caption }}</slot>
      </caption>
      <thead v-bind="section('thead')" class="wl-table__head" :class="stickyHeader && 'wl-table__head--sticky'">
        <tr>
          <th
            v-if="selectionMode"
            v-bind="section('selectionHeader')"
            class="wl-table__th wl-table__selection"
            scope="col"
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
              @change="selectAll"
            />
          </th>
          <th
            v-if="expandable"
            v-bind="section('expansionHeader')"
            class="wl-table__th wl-table__disclosure"
            scope="col"
            :aria-label="locale.expandRowColumn"
          ></th>
          <th
            v-for="col in columns"
            :key="col.key"
            v-bind="section('headerCell')"
            class="wl-table__th"
            :class="{ 'wl-table__cell--num': col.numeric }"
            :style="{ width: widthOf(col), minWidth: col.sticky ? widthOf(col) : undefined, textAlign: col.align, ...stickyStyles.get(col.key) }"
            :data-sticky="col.sticky"
            :aria-sort="directionOf(col) === 'asc' ? 'ascending' : directionOf(col) === 'desc' ? 'descending' : undefined"
            scope="col"
          >
            <button
              v-if="col.sortable"
              v-bind="section('sortButton')"
              class="wl-table__sort"
              type="button"
              :aria-label="sortLabel(col)"
              :disabled="loading"
              @click="toggleSort(col)"
            >
              <slot
                :name="`header-${col.key}`"
                :column="col"
                :sort="sort"
                :direction="directionOf(col)"
              >{{ col.label }}</slot>
              <span aria-hidden="true">{{ directionOf(col) === 'asc' ? '↑' : directionOf(col) === 'desc' ? '↓' : '↕' }}</span>
            </button>
            <slot
              v-else
              :name="`header-${col.key}`"
              :column="col"
              :sort="sort"
              :direction="directionOf(col)"
            >{{ col.label }}</slot>
          </th>
        </tr>
      </thead>
      <tbody v-bind="section('tbody')" class="wl-table__body">
        <template v-for="entry in entries" :key="entry.key">
          <!-- Interactive cells supply their own keyboard actions. Row click is a pointer convenience. -->
          <!-- eslint-disable-next-line vuejs-accessibility/click-events-have-key-events -->
          <tr
            v-bind="section('bodyRow')"
            class="wl-table__row"
            :class="classOf(entry.row, entry.index)"
            :data-selected="selectionMode ? selectedKeys.has(entry.key) : undefined"
            :aria-selected="selectionMode ? selectedKeys.has(entry.key) : undefined"
            :data-stripe="striped && entry.index % 2 === 1 ? '' : undefined"
            @click="clickRow(entry, $event)"
          >
            <td v-if="selectionMode" v-bind="section('selectionCell')" class="wl-table__td wl-table__selection">
              <input
                v-bind="section('selectionInput')"
                :type="selectionMode === 'multiple' ? 'checkbox' : 'radio'"
                :name="selectionMode === 'single' ? selectionName : undefined"
                :checked="selectedKeys.has(entry.key)"
                :disabled="loading"
                :aria-label="formatWlLocaleText(locale.selectRow, { row: entry.index + 1 })"
                @change="selectRow(entry.key)"
              />
            </td>
            <td v-if="expandable" v-bind="section('expansionToggleCell')" class="wl-table__td wl-table__disclosure">
              <button
                v-bind="section('expansionToggle')"
                type="button"
                class="wl-table__expand"
                :aria-label="formatWlLocaleText(expandedKeys.has(entry.key) ? locale.collapseRow : locale.expandRow, { row: entry.index + 1 })"
                :aria-expanded="expandedKeys.has(entry.key)"
                :aria-controls="expandedKeys.has(entry.key) ? expansionId(entry.index) : undefined"
                :disabled="loading"
                @click="toggleExpanded(entry.key)"
              ><WlIcon :name="expandedKeys.has(entry.key) ? 'chevron-down' : 'chevron-right'" :size="16" /></button>
            </td>
            <td
              v-for="col in columns"
              :key="col.key"
              class="wl-table__td"
              :class="{ 'wl-table__cell--num': col.numeric }"
              :style="{ textAlign: col.align, ...stickyStyles.get(col.key) }"
              :data-sticky="col.sticky"
            >
              <slot
                :name="`cell-${col.key}`"
                :row="entry.row"
                :value="valueOf(entry.row, col.key)"
                :row-index="entry.index"
                :row-key="entry.key"
                :selected="selectedKeys.has(entry.key)"
              >{{ valueOf(entry.row, col.key) }}</slot>
            </td>
          </tr>
          <tr v-if="expandable && expandedKeys.has(entry.key)" v-bind="section('expansionRow')" class="wl-table__expansion">
            <td
              v-bind="section('expansionCell')"
              :id="expansionId(entry.index)"
              :colspan="columnCount"
              class="wl-table__td"
            >
              <slot
                name="expansion"
                :row="entry.row"
                :row-index="entry.index"
                :row-key="entry.key"
              ></slot>
            </td>
          </tr>
        </template>
        <tr v-if="entries.length === 0 && !loading" v-bind="section('emptyMessage')">
          <td v-bind="section('emptyMessageCell')" class="wl-table__empty-cell" :colspan="columnCount">
            <slot name="empty">{{ emptyMessage ?? locale.noData }}</slot>
          </td>
        </tr>
      </tbody>
      <tfoot v-if="slots.footer" v-bind="section('footer')"><slot name="footer"></slot></tfoot>
    </table>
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
