<script setup lang="ts">
import { type AriaAttributes, computed, ref, useAttrs, watch } from "vue";
import type { WlPt } from "../pt-types";
import type { WlTreeExpose, WlTreeKey, WlTreeNode, WlTreeNodeSlotProps } from "../tree-types";
import { mergeWlAttrs, useWlLocale, useWlMotion, useWlPt } from "../config";
import { useAnchoredOverlay } from "../utils/anchoredOverlay";
import { splitInputAttrs } from "../utils/inputAttrs";
import { markOverlayLeaving, restoreOverlayEntering } from "../utils/overlayTransition";
import { indexWlTree } from "../utils/tree";
import { useWlHydrationId } from "../utils/useWlId";
import WlIcon from "./WlIcon.vue";
import WlTree from "./WlTree.vue";

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<{
  /** Nested choices with unique keys. */
  nodes: readonly WlTreeNode[];
  /** Text shown before a choice is made. */
  placeholder?: string;
  /** Offer a separate clear action. */
  clearable?: boolean;
  /** Prevent interaction and exclude the value from form submission. */
  disabled?: boolean;
  /** Expose a validation error on the trigger. */
  invalid?: boolean;
  /** Name of the submitted form value. */
  name?: string;
  /** ID of the associated native form when mounted outside it. */
  form?: string;
  /** Animate the panel. Defaults to WlConfig.motion. */
  motion?: boolean;
  /** Attributes of the trigger, display and overlay. */
  pt?: WlPt<"treeSelect">;
}>(), { motion: undefined });

const selected = defineModel<WlTreeKey | null>({ default: null });
const expandedKeys = defineModel<readonly WlTreeKey[]>("expandedKeys", { default: () => [] });
defineSlots<{
  /** Customize the non-interactive content of a tree row. */
  node?(props: WlTreeNodeSlotProps): unknown;
  /** Content when there are no choices. */
  empty?(): unknown;
}>();

const locale = useWlLocale();
const attrs = useAttrs();
const forwarded = computed(() => splitInputAttrs(attrs));
const section = useWlPt("treeSelect", computed(() => props.pt));
const triggerAttrs = computed(() => mergeWlAttrs(section("trigger"), forwarded.value.inputAttrs));
const label = computed(() => triggerAttrs.value["aria-label"] as string | undefined);
const ariaInvalid = computed(() => props.invalid || triggerAttrs.value["aria-invalid"] as AriaAttributes["aria-invalid"]);
const tree = ref<WlTreeExpose>();
const uid = useWlHydrationId();
const panelId = `wl-tree-select-${uid}-panel`;
const treeIndex = computed(() => indexWlTree(props.nodes));
const selectedLabel = computed(() => selected.value === null ? undefined : treeIndex.value.get(selected.value)?.node.label);
const motion = useWlMotion(computed(() => props.motion));
const { anchor, panel, visible, style, show, hide } = useAnchoredOverlay({
  onOpen: () => tree.value?.focus(true)
});

function open(): void {
  if (props.disabled) return;
  anchor.value?.focus({ preventScroll: true });
  show();
}

function closeAndFocus(): void {
  hide();
  anchor.value?.focus({ preventScroll: true });
}

function clear(): void {
  if (props.disabled) return;
  selected.value = null;
  closeAndFocus();
}

watch(() => props.disabled, (disabled) => {
  if (disabled) hide();
});
defineExpose({ focus: (): void => anchor.value?.focus() });
</script>

<template>
  <div
    v-bind="mergeWlAttrs(section('root'), forwarded.rootAttrs)"
    class="wl-tree-select"
    data-wl="tree-select"
    :data-wl-uid="uid"
    :data-invalid="invalid || undefined"
    :data-disabled="disabled || undefined"
  >
    <button
      ref="anchor"
      v-bind="triggerAttrs"
      type="button"
      class="wl-tree-select__trigger"
      :disabled="disabled"
      aria-haspopup="tree"
      :aria-expanded="visible"
      :aria-controls="visible ? panelId : undefined"
      :aria-invalid="ariaInvalid"
      @click="visible ? hide() : open()"
      @keydown.down.prevent="visible ? tree?.focus(true) : open()"
    >
      <span v-bind="section('label')" class="wl-tree-select__label">{{ selectedLabel ?? placeholder ?? locale.showOptions }}</span>
      <WlIcon v-bind="section('indicator')" name="chevron-down" :size="16" />
    </button>
    <button
      v-if="clearable && selected !== null"
      v-bind="section('clear')"
      type="button"
      class="wl-tree-select__clear"
      :aria-label="locale.clear"
      :disabled="disabled"
      @click="clear"
    ><WlIcon name="x" :size="14" /></button>
    <input
      v-if="name && selected !== null"
      type="hidden"
      :name="name"
      :form="form"
      :value="selected"
      :disabled="disabled"
    />
    <Teleport to="body">
      <Transition
        name="wl-pop-motion"
        :css="motion"
        @before-leave="markOverlayLeaving"
        @before-enter="restoreOverlayEntering"
        @leave-cancelled="restoreOverlayEntering"
      >
        <!-- Tab is delegated from focused rows so navigation resumes at the opener. -->
        <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -->
        <div
          v-if="visible"
          ref="panel"
          v-bind="section('panel')"
          class="wl-tree-select__panel"
          :style="style"
          @keydown.tab="closeAndFocus"
        >
          <WlTree
            :id="panelId"
            ref="tree"
            v-bind="section('tree')"
            v-model="selected"
            v-model:expanded-keys="expandedKeys"
            :nodes="nodes"
            :label="label"
            @select="closeAndFocus"
          >
            <template v-if="$slots.node" #node="scope"><slot name="node" v-bind="scope"></slot></template>
            <template v-if="$slots.empty" #empty><slot name="empty"></slot></template>
          </WlTree>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>
