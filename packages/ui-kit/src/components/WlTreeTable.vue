<script setup lang="ts" generic="Row extends object = WlTableRow">
/** WlTreeTable public component contract.
 * @since 1.5.0
 * @slot expansion - Disclosure indicator for a branch.
 * @slot cell-<key> - Typed field or virtual column content.
 * @slot empty - Empty body.
 * @slot loading - Loading message.
 */
import { computed, nextTick, ref, watch } from "vue";
import type { WlNoModelModifiers } from "../model-types";
import type { WlPt } from "../pt-types";
import type { WlTableRow, WlTableRowKey, WlTableSelectionMode } from "../table-types";
import type { WlTreeTableChildren, WlTreeTableColumn, WlTreeTableSlots } from "../tree-table-types";
import { useWlVirtualizer } from "../composables/useWlVirtualizer";
import { useWlLocale, useWlPt } from "../config";
import { formatWlLocaleText } from "../locale";
import { finiteOr } from "../utils/number";
import { createTableKeyResolver, tableWidth } from "../utils/table";
import { indexTree, nearestVisibleAncestor, treePositions, visibleTreeRows } from "../utils/tree";
import WlIcon from "./WlIcon.vue";

const props = defineProps<{
  /** Root rows in application-defined order. */
  value: readonly Row[];
  /** Field or computed columns. The first column contains disclosure controls. */
  columns: readonly WlTreeTableColumn<NoInfer<Row>>[];
  /** Globally unique, stable key across all branches. */
  rowKey: WlTableRowKey<NoInfer<Row>>;
  /** Field or callback for nested rows. Defaults to children. */
  children?: WlTreeTableChildren<NoInfer<Row>>;
  /** Independent selection by key. No implicit descendant selection. */
  selectionMode?: WlTableSelectionMode;
  /** Render fixed-height rows in a bounded window. */
  virtual?: boolean | { rowHeight?: number; overscan?: number };
  /** Viewport height in pixels or as a CSS length. */
  height?: string | number;
  /** Replace the body with the loading message. */
  loading?: boolean;
  /** Accessible name of the tree grid. */
  ariaLabel?: string;
  /** Pass-through attributes for the table and its controls. */
  pt?: WlPt<"treeTable">;
  /** Model modifiers are unsupported. */
  selectionModifiers?: WlNoModelModifiers;
  /** Model modifiers are unsupported. */
  expandedKeysModifiers?: WlNoModelModifiers;
}>();
/** Open branches, retained while ancestors are closed. */
const expandedKeys = defineModel<readonly PropertyKey[], never>("expandedKeys", { default: () => [] });
/** Selected keys, including descendants of closed branches. */
const selection = defineModel<readonly PropertyKey[], never>("selection", { default: () => [] });
defineSlots<WlTreeTableSlots<Row>>();
const locale = useWlLocale();
const section = useWlPt("treeTable", computed(() => props.pt));
const viewport = ref<HTMLElement | null>(null);
const resolveKeys = createTableKeyResolver("WlTreeTable");
function childrenOf(row: Row): readonly Row[] | undefined {
  if (typeof props.children === "function") return props.children(row);
  const nested = props.children === undefined ? (row as WlTableRow).children : row[props.children];
  return Array.isArray(nested) ? nested : undefined;
}
const index = computed(() => indexTree(props.value, resolveKeys<Row>(props.rowKey, true), childrenOf));
const expanded = computed(() => new Set(expandedKeys.value));
const selected = computed(() => new Set(selection.value));
const rows = computed(() => visibleTreeRows(index.value, expanded.value));
const positions = computed(() => treePositions(rows.value));
const settings = computed(() => typeof props.virtual === "object" ? props.virtual : undefined);
const rowHeight = computed(() => Math.max(28, finiteOr(settings.value?.rowHeight, 44)));
const height = computed(() => props.height ?? (props.virtual ? 360 : undefined));
const { range, totalSize, scrollToIndex } = useWlVirtualizer({
  container: () => props.virtual ? viewport.value : null,
  count: () => rows.value.length,
  itemHeight: rowHeight,
  viewportInset: 40,
  initialVisibleCount: () => Math.ceil(finiteOr(height.value, 360) / rowHeight.value),
  overscan: () => settings.value?.overscan
});
const start = computed(() => props.virtual ? range.value.start : 0);
const rendered = computed(() => props.virtual ? rows.value.slice(start.value, range.value.end) : rows.value);
const after = computed(() => props.virtual ? totalSize.value - range.value.end * rowHeight.value : 0);
const columns = computed(() => Math.max(1, props.columns.length + Number(Boolean(props.selectionMode))));
const focused = ref<PropertyKey>();
const focusKey = computed(() => rendered.value.some((entry) => entry.key === focused.value) ? focused.value : rendered.value[0]?.key);
function focusAt(position: number) {
  const target = rows.value[position];
  if (!target) return;
  focused.value = target.key;
  if (props.virtual) scrollToIndex(position);
  void nextTick(() => viewport.value?.querySelector<HTMLElement>(`[data-row-index="${position}"]`)?.focus());
}
watch(rows, (_, previous) => {
  const key = focused.value;
  if (key === undefined || positions.value.has(key)) return;
  const hadFocus = viewport.value?.contains(viewport.value.ownerDocument.activeElement);
  const parent = nearestVisibleAncestor(key, previous, positions.value);
  focused.value = parent;
  if (hadFocus) focusAt(parent === undefined ? 0 : positions.value.get(parent)!);
});
function toggleBranch(key: PropertyKey) {
  if (props.loading || !index.value.get(key)?.hasChildren) return;
  const next = new Set(expanded.value);
  if (!next.delete(key)) next.add(key);
  expandedKeys.value = [...next];
}
function select(key: PropertyKey) {
  if (!props.selectionMode || props.loading) return;
  const next = new Set(selected.value);
  if (!next.delete(key)) {
    if (props.selectionMode === "single") next.clear();
    next.add(key);
  }
  selection.value = [...next];
}
function navigate(event: KeyboardEvent, position: number) {
  const row = rows.value[position];
  if (!row || event.target !== event.currentTarget) return;
  switch (event.key) {
    case "ArrowDown":
      focusAt(position + 1);
      break;
    case "ArrowUp":
      focusAt(position - 1);
      break;
    case "Home":
      focusAt(0);
      break;
    case "End":
      focusAt(rows.value.length - 1);
      break;
    case "ArrowRight":
      if (row.hasChildren && !expanded.value.has(row.key)) toggleBranch(row.key);
      else if (row.hasChildren) focusAt(position + 1);
      break;
    case "ArrowLeft":
      if (row.hasChildren && expanded.value.has(row.key)) toggleBranch(row.key);
      else if (row.parent !== undefined) focusAt(positions.value.get(row.parent)!);
      break;
    case "Enter":
      toggleBranch(row.key);
      break;
    case " ":
      select(row.key);
      break;
    default: return;
  }
  event.preventDefault();
}
function cell(row: Row, key: string) {
  return (row as WlTableRow)[key];
}
function rowName(row: Row, key: PropertyKey) {
  return String(cell(row, props.columns[0]?.key ?? "") ?? key);
}
</script>

<template>
  <div
    ref="viewport"
    v-bind="section('root')"
    data-wl="tree-table"
    class="wl-tree-table"
    :style="{ height: tableWidth(height) }"
  >
    <table
      v-bind="section('table')"
      class="wl-tree-table__table"
      role="treegrid"
      :aria-label="ariaLabel"
      :aria-busy="loading || undefined"
      :aria-rowcount="loading || !rows.length ? 2 : rows.length + 1"
      :aria-multiselectable="selectionMode === 'multiple' || undefined"
    >
      <thead>
        <tr aria-rowindex="1">
          <th
            v-if="selectionMode"
            class="wl-tree-table__header"
            scope="col"
            :aria-label="locale.rowSelection"
            style="width: 3rem"
          ></th>
          <th
            v-for="column in props.columns"
            :key="column.key"
            v-bind="section('header')"
            class="wl-tree-table__header"
            scope="col"
            :style="{ width: tableWidth(column.width), textAlign: column.align ?? (column.numeric ? 'end' : 'start') }"
          >{{ column.label }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-if="loading">
          <td v-bind="section('loading')" class="wl-tree-table__loading" :colspan="columns">
            <slot name="loading">{{ locale.loading }}</slot>
          </td>
        </tr>
        <tr v-else-if="!rows.length">
          <td v-bind="section('emptyMessage')" class="wl-tree-table__empty-message" :colspan="columns">
            <slot name="empty">{{ locale.noData }}</slot>
          </td>
        </tr>
        <template v-else>
          <tr v-if="start" aria-hidden="true">
            <td :colspan="columns" class="wl-tree-table__pad" :style="{ height: start * rowHeight + 'px' }"></td>
          </tr>
          <tr
            v-for="(entry, i) in rendered"
            :key="entry.key"
            v-bind="section('row')"
            class="wl-tree-table__row"
            :data-row-index="start + i"
            :tabindex="entry.key === focusKey ? 0 : -1"
            :aria-rowindex="start + i + 2"
            :aria-level="entry.level"
            :aria-posinset="entry.position"
            :aria-setsize="entry.siblings"
            :aria-expanded="entry.hasChildren ? expanded.has(entry.key) : undefined"
            :aria-selected="selectionMode ? selected.has(entry.key) : undefined"
            @focusin="focused = entry.key"
            @keydown="navigate($event, start + i)"
          >
            <td v-if="selectionMode" class="wl-tree-table__cell">
              <input
                v-bind="section('selection')"
                type="checkbox"
                class="wl-tree-table__selection"
                tabindex="-1"
                :checked="selected.has(entry.key)"
                :aria-label="formatWlLocaleText(
                  locale.selectRow,
                  { row: rowName(entry.node, entry.key) }
                )"
                @change="select(entry.key)"
              />
            </td>
            <td
              v-for="(column, col) in props.columns"
              :key="column.key"
              v-bind="section('cell')"
              class="wl-tree-table__cell"
              :style="{ textAlign: column.align ?? (column.numeric ? 'end' : 'start') }"
            >
              <div
                class="wl-tree-table__content"
                :style="{
                  paddingInlineStart: col ? undefined : (entry.level - 1) * 1.25 + 'rem',
                  height: virtual ? rowHeight + 'px' : undefined
                }"
              >
                <button
                  v-if="!col && entry.hasChildren"
                  v-bind="section('toggle')"
                  type="button"
                  class="wl-tree-table__toggle"
                  tabindex="-1"
                  :aria-expanded="expanded.has(entry.key)"
                  :aria-label="formatWlLocaleText(
                    expanded.has(entry.key) ? locale.collapseRow : locale.expandRow,
                    { row: rowName(entry.node, entry.key) }
                  )"
                  @click="toggleBranch(entry.key)"
                >
                  <slot
                    name="expansion"
                    :row="entry.node"
                    :expanded="expanded.has(entry.key)"
                    :level="entry.level"
                  >
                    <WlIcon :name="expanded.has(entry.key) ? 'chevron-down' : 'chevron-right'" :size="16" />
                  </slot>
                </button>
                <span v-else-if="!col" class="wl-tree-table__indent" aria-hidden="true"></span>
                <slot
                  :name="`cell-${column.key}`"
                  :row="entry.node"
                  :row-index="start + i"
                  :row-key="entry.key"
                  :value="cell(entry.node, column.key)"
                  :selected="selected.has(entry.key)"
                >{{ cell(entry.node, column.key) }}</slot>
              </div>
            </td>
          </tr>
          <tr v-if="after" aria-hidden="true">
            <td :colspan="columns" class="wl-tree-table__pad" :style="{ height: after + 'px' }"></td>
          </tr>
        </template>
      </tbody>
    </table>
  </div>
</template>
