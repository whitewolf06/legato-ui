<script setup lang="ts">
import { computed, nextTick, ref, watch } from "vue";
import type { WlPt } from "../pt-types";
import type { WlTreeExpose, WlTreeKey, WlTreeNode, WlTreeNodeSlotProps } from "../tree-types";
import { useWlLocale, useWlPt } from "../config";
import { indexWlTree } from "../utils/tree";
import WlIcon from "./WlIcon.vue";

const props = defineProps<{
  /** Nested nodes with unique keys. */
  nodes: readonly WlTreeNode[];
  /** Accessible label for the tree. */
  label?: string;
  /** Prevent focus and selection of all nodes. */
  disabled?: boolean;
  /** Attributes of the tree and its rendered rows. */
  pt?: WlPt<"tree">;
}>();

const emit = defineEmits<{
  /** An enabled node was activated, even when already selected. */
  select: [node: WlTreeNode];
}>();
const selected = defineModel<WlTreeKey | null>({ default: null });
const expandedKeys = defineModel<readonly WlTreeKey[]>("expandedKeys", { default: () => [] });
defineSlots<{
  /** Row label or other non-interactive content. */
  node?(props: WlTreeNodeSlotProps): unknown;
  /** Content when the tree has no nodes. */
  empty?(): unknown;
}>();

const locale = useWlLocale();
const section = useWlPt("tree", computed(() => props.pt));
const root = ref<HTMLDivElement>();
const focused = ref<WlTreeKey>();
const elements = new Map<WlTreeKey, HTMLElement>();
const index = computed(() => indexWlTree(props.nodes));
const expanded = computed(() => new Set(expandedKeys.value));
const rows = computed(() => {
  const open = new Set<WlTreeKey>();
  return [...index.value.values()].filter((row) => {
    if (row.parent !== undefined && !open.has(row.parent)) return false;
    if (expanded.value.has(row.node.key)) open.add(row.node.key);
    return true;
  });
});
const enabled = computed(() => props.disabled ? [] : rows.value.filter(({ node }) => !node.disabled));
const selectedRow = computed(() => enabled.value.find(({ node }) => node.key === selected.value));
const focusKey = computed(() => enabled.value.some(({ node }) => node.key === focused.value)
  ? focused.value
  : selectedRow.value?.node.key ?? enabled.value[0]?.node.key);

function saveElement(key: WlTreeKey, element: unknown): void {
  if (element instanceof HTMLElement) elements.set(key, element);
  else elements.delete(key);
}
function move(key: WlTreeKey | undefined): void {
  focused.value = key;
  const target = key === undefined ? root.value : elements.get(key);
  target?.focus();
}
function focus(preferSelected = false): void {
  move((preferSelected ? selectedRow.value?.node.key : undefined) ?? focusKey.value);
}

// Collapse or removal may unmount the focused item. Prefer a surviving ancestor
// and keep focus in the tree if it was already there.
watch(enabled, (next, previous) => {
  const key = focused.value;
  if (key === undefined || next.some(({ node }) => node.key === key)) return;
  const hadFocus = root.value?.contains(root.value.ownerDocument.activeElement);
  let parent = previous.find(({ node }) => node.key === key)?.parent;
  while (parent !== undefined && !next.some(({ node }) => node.key === parent)) {
    parent = previous.find(({ node }) => node.key === parent)?.parent;
  }
  focused.value = parent;
  if (hadFocus && !props.disabled) void nextTick(() => move(focusKey.value));
});

function expand(node: WlTreeNode, open: boolean): void {
  if (props.disabled || node.disabled || !node.children?.length || open === expanded.value.has(node.key)) return;
  expandedKeys.value = open
    ? [...expandedKeys.value, node.key]
    : expandedKeys.value.filter((key) => key !== node.key);
}

function choose(node: WlTreeNode): void {
  if (props.disabled || node.disabled) return;
  selected.value = node.key;
  emit("select", node);
}

function onClick(event: MouseEvent, node: WlTreeNode): void {
  if (props.disabled || node.disabled) return;
  move(node.key);
  if (event.target instanceof Element && event.target.closest("[data-wl-tree-expander]")) {
    expand(node, !expanded.value.has(node.key));
  } else choose(node);
}

function onKeydown(event: KeyboardEvent, node: WlTreeNode): void {
  if (props.disabled || node.disabled || event.altKey || event.ctrlKey || event.metaKey) return;
  const position = enabled.value.findIndex((row) => row.node.key === node.key);
  const row = enabled.value[position];
  if (!row) return;
  switch (event.key) {
    case "Enter":
    case " ":
      choose(node);
      break;
    case "ArrowDown":
      if (enabled.value[position + 1]) move(enabled.value[position + 1]?.node.key);
      break;
    case "ArrowUp":
      if (enabled.value[position - 1]) move(enabled.value[position - 1]?.node.key);
      break;
    case "Home":
      move(enabled.value[0]?.node.key);
      break;
    case "End":
      move(enabled.value[enabled.value.length - 1]?.node.key);
      break;
    case "ArrowRight":
      if (!expanded.value.has(node.key)) expand(node, true);
      else {
        const child = enabled.value.find((candidate) => candidate.parent === node.key);
        if (child) move(child.node.key);
      }
      break;
    case "ArrowLeft":
      if (expanded.value.has(node.key)) expand(node, false);
      else {
        const parent = enabled.value.find((candidate) => candidate.node.key === row.parent);
        if (parent) move(parent.node.key);
      }
      break;
    default: return;
  }
  event.preventDefault();
}

defineExpose({ focus } satisfies WlTreeExpose);
</script>

<template>
  <div
    ref="root"
    v-bind="section('root')"
    class="wl-tree"
    role="tree"
    data-wl="tree"
    :aria-label="label ?? locale.options"
    :aria-disabled="disabled || undefined"
    :tabindex="-1"
  >
    <!-- Rows use a roving tabindex and remain programmatically focusable. -->
    <!-- eslint-disable-next-line vuejs-accessibility/interactive-supports-focus -->
    <div
      v-for="{ node, level, position, siblings } in rows"
      :key="node.key"
      :ref="(element: unknown) => saveElement(node.key, element)"
      v-bind="section('item')"
      class="wl-tree__item"
      role="treeitem"
      :aria-expanded="node.children?.length ? expanded.has(node.key) : undefined"
      :aria-selected="selected === node.key"
      :aria-disabled="node.disabled || disabled || undefined"
      :aria-level="level"
      :aria-posinset="position"
      :aria-setsize="siblings"
      :tabindex="focusKey === node.key ? 0 : -1"
      :style="{ '--wl-tree-depth': level - 1 }"
      @focus="focused = node.key"
      @keydown="onKeydown($event, node)"
      @click="onClick($event, node)"
    >
      <span v-bind="section('indent')" class="wl-tree__indent" aria-hidden="true"></span>
      <span
        v-bind="section('expander')"
        class="wl-tree__expander"
        :data-wl-tree-expander="node.children?.length ? '' : undefined"
        aria-hidden="true"
      >
        <WlIcon v-if="node.children?.length" :name="expanded.has(node.key) ? 'chevron-down' : 'chevron-right'" :size="16" />
      </span>
      <span v-bind="section('label')" class="wl-tree__label">
        <slot
          name="node"
          :node="node"
          :level="level"
          :expanded="expanded.has(node.key)"
          :selected="selected === node.key"
        >{{ node.label }}</slot>
      </span>
      <WlIcon
        v-if="selected === node.key"
        class="wl-tree__check"
        name="check"
        :size="16"
      />
    </div>
    <div
      v-if="!rows.length"
      v-bind="section('empty')"
      class="wl-tree__empty"
      role="status"
    >
      <slot name="empty">{{ locale.noData }}</slot>
    </div>
  </div>
</template>
