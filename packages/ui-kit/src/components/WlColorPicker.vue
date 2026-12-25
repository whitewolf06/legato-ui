<script setup lang="ts">
/** WlColorPicker public component contract.
 * @since 0.1.0
 */
import { computed, nextTick, ref, useAttrs, watch } from "vue";
import type { WlPt } from "../pt-types";
import type { WlColorPickerSize } from "../types";
import { mergeWlAttrs, useWlLocale, useWlMotion, useWlPt } from "../config";
import { useAnchoredOverlay } from "../utils/anchoredOverlay";
import { normalizePickerColor, pickerHex, pickerHsva, type PickerHsva } from "../utils/colorPicker";
import { getWlControlProps, splitInputAttrs } from "../utils/inputAttrs";
import { getFocusableElements } from "../utils/overlayLifecycle";
import { markOverlayLeaving, restoreOverlayEntering } from "../utils/overlayTransition";
import { useWlHydrationId } from "../utils/useWlId";
import ColorPickerControls from "./internal/ColorPickerControls.vue";

defineOptions({ inheritAttrs: false });
/** Kit accent / success / warn / danger + gray ramp (foundation hexes).
 *  Inlined into withDefaults — defineProps cannot reference local variables. */
const props = withDefaults(
  defineProps<{
    /** Normalized lowercase hex; alpha mode includes the final opacity byte. */
    modelValue?: string;
    /** Palette HEX colours. */
    swatches?: readonly string[];
    /**
     * Field and swatch size.
     * @default "md"
     */
    size?: WlColorPickerSize;
    /**
     * Disables the palette and input.
     * @default false
     */
    disabled?: boolean;
    /**
     * External error state.
     * @default false
     */
    invalid?: boolean;
    /**
     * Enable an alpha channel in the selected color.
     * @default false
     */
    alpha?: boolean;
    /**
     * Show the gradient and hue slider alongside the swatches.
     * @default true
     */
    custom?: boolean;
    /** Animate the color panel according to WlConfig.motion unless overridden. */
    motion?: boolean;
    /** Attributes and callbacks for the component's documented pass-through sections. */
    pt?: WlPt<"colorpicker">;
    /**
     * Accessible colour list name.
     * Defaults to WlConfig.locale.colorPalette (English when unconfigured).
     * @default undefined
     */
    paletteLabel?: string;
    /**
     * Accessible HEX field name.
     * Defaults to WlConfig.locale.colorHex (English when unconfigured).
     * @default undefined
     */
    inputLabel?: string;
  }>(),
  {
    modelValue: "",
    swatches: () => [
      "#2563eb",
      "#2e9e68",
      "#bf8615",
      "#d2494f",
      "#f7f7f8",
      "#e7e7ea",
      "#dcdce1",
      "#b9bdc6",
      "#9aa0aa",
      "#5d626c",
      "#43474f",
      "#22252b"
    ],
    size: "md",
    disabled: false,
    invalid: false,
    alpha: false,
    custom: true,
    motion: undefined
  }
);

const emit = defineEmits<{
  /** Normalized #rrggbb, or #rrggbbaa with alpha enabled. */
  "update:modelValue": [value: string];
}>();

const locale = useWlLocale();
const attrs = useAttrs();
const section = useWlPt("colorpicker", computed(() => props.pt));
const attrGroups = computed(() => splitInputAttrs(attrs));
const inputAttrs = computed(() => mergeWlAttrs(attrGroups.value.inputAttrs, section("input")));
const controlProps = computed(() => getWlControlProps(inputAttrs.value));
const locked = computed(() => props.disabled || controlProps.value.readonly);
const hexLabel = computed(() => controlProps.value.ariaLabel
  ?? (controlProps.value.ariaLabelledby ? undefined : props.inputLabel ?? locale.value.colorHex));
const paletteName = computed(() => props.paletteLabel ?? locale.value.colorPalette);
const uid = useWlHydrationId();
const panelId = "wl-color-panel-" + uid;
const motion = useWlMotion(computed(() => props.motion));
const control = ref<HTMLInputElement | null>(null);
const { anchor, panel, visible, style, show, hide } = useAnchoredOverlay({
  width: { min: 268, max: 268 }, offset: 6
});
const hasPanel = computed(() => props.custom || props.alpha || props.swatches.length > 0);
const draft = ref("");
const draftInvalid = ref(false);
const isInvalid = computed(() => props.invalid || draftInvalid.value);
const focusedIndex = ref(0);
const hsva = ref<PickerHsva>(pickerHsva(props.modelValue || "#ff0000"));
const selected = computed(() => normalizePickerColor(draft.value, props.alpha)
  ?? normalizePickerColor(props.modelValue, props.alpha));

function isSelected(hex: string): boolean {
  return selected.value !== null && normalizePickerColor(hex, props.alpha) === selected.value;
}

function select(hex: string): void {
  const value = normalizePickerColor(hex, props.alpha);
  if (locked.value || !value) return;
  draftInvalid.value = false;
  draft.value = value;
  hsva.value = pickerHsva(value);
  emit("update:modelValue", value);
}

function changeColor(color: PickerHsva): void {
  if (locked.value) return;
  hsva.value = color;
  draft.value = pickerHex(color, props.alpha);
  draftInvalid.value = false;
  emit("update:modelValue", draft.value);
}

watch([() => props.modelValue, () => props.alpha], ([value, alpha], previous) => {
  const next = normalizePickerColor(value, alpha);
  // A model echo must not round the pointer position, lose hue at black or expand a short HEX mid-keystroke.
  if (next && alpha === previous?.[1] && next === normalizePickerColor(draft.value, alpha)) return;
  draft.value = next ?? normalizePickerColor(value, true)?.slice(0, 7) ?? value;
  draftInvalid.value = false;
  // With no selection, moving just the hue bar should already produce a visible color.
  hsva.value = pickerHsva(draft.value || "#ff0000");
}, { immediate: true });

watch([selected, () => props.swatches], () => {
  const index = props.swatches.findIndex(isSelected);
  focusedIndex.value = index >= 0 ? index : Math.min(focusedIndex.value, Math.max(0, props.swatches.length - 1));
}, { immediate: true, deep: true });

watch([locked, hasPanel], () => {
  if (locked.value || !hasPanel.value) hide();
});

function onInput(event: Event): void {
  if (locked.value) return;
  draft.value = (event.target as HTMLInputElement).value;
  const value = normalizePickerColor(draft.value, props.alpha);
  draftInvalid.value = Boolean(draft.value.trim()) && !value;
  if (value) {
    hsva.value = pickerHsva(value);
    emit("update:modelValue", value);
  }
}

function finishInput(): void {
  draft.value = normalizePickerColor(draft.value, props.alpha) ?? draft.value;
}

function open(focusPanel: boolean): void {
  if (locked.value || !hasPanel.value) return;
  if (!visible.value) show();
  if (focusPanel) void nextTick(() => getFocusableElements(panel.value)[0]?.focus({ preventScroll: true }));
}

function close(): void {
  hide();
  control.value?.focus({ preventScroll: true });
}

function onFieldKeydown(event: KeyboardEvent): void {
  if (event.key === "ArrowDown" || event.key === "F4") {
    if (hasPanel.value && !locked.value) {
      event.preventDefault();
      open(true);
    }
  } else if (visible.value && event.key === "Enter") {
    event.preventDefault();
    finishInput();
    hide();
  } else if (event.key === "Tab") hide();
}

function onPanelTab(event: KeyboardEvent): void {
  const items = getFocusableElements(panel.value);
  if (event.target === (event.shiftKey ? items[0] : items[items.length - 1])) {
    event.preventDefault();
    close();
  }
}

function leave(event: FocusEvent): void {
  const next = event.relatedTarget;
  if (next instanceof Node && !anchor.value?.contains(next) && !panel.value?.contains(next)) hide();
}

async function onSwatchKeydown(event: KeyboardEvent, index: number): Promise<void> {
  if (!props.swatches.length) return;
  let nextIndex: number | undefined;
  if (event.key === "ArrowRight" || event.key === "ArrowDown") {
    nextIndex = (index + 1) % props.swatches.length;
  } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
    nextIndex = (index - 1 + props.swatches.length) % props.swatches.length;
  } else if (event.key === "Home") {
    nextIndex = 0;
  } else if (event.key === "End") {
    nextIndex = props.swatches.length - 1;
  }
  if (nextIndex === undefined) return;

  event.preventDefault();
  const grid = (event.currentTarget as HTMLElement).parentElement;
  focusedIndex.value = nextIndex;
  await nextTick();
  const buttons = grid?.querySelectorAll<HTMLElement>(".wl-color-picker__sw");
  buttons?.[nextIndex]?.focus();
}
</script>

<template>
  <div
    ref="anchor"
    v-bind="mergeWlAttrs(section('root'), attrGroups.rootAttrs)"
    class="wl-color-picker"
    :class="{ 'is-disabled': disabled, 'is-invalid': isInvalid }"
    data-wl="color-picker"
    :data-wl-uid="uid"
    :data-size="size"
    :data-disabled="disabled || undefined"
    :data-invalid="isInvalid || undefined"
    :data-open="visible || undefined"
    @focusout="leave"
  >
    <input
      ref="control"
      v-bind="inputAttrs"
      :value="draft"
      class="wl-color-picker__hex"
      :class="{ 'is-invalid': isInvalid }"
      :aria-invalid="isInvalid || undefined"
      :aria-label="hexLabel"
      :aria-haspopup="hasPanel ? 'dialog' : undefined"
      :aria-controls="visible ? panelId : undefined"
      :aria-keyshortcuts="hasPanel ? 'ArrowDown F4' : undefined"
      :disabled="disabled"
      :placeholder="alpha ? '#000000ff' : '#000000'"
      spellcheck="false"
      autocomplete="off"
      @input="onInput"
      @blur="finishInput"
      @click="open(false)"
      @keydown="onFieldKeydown"
    />
    <span
      v-bind="section('preview')"
      class="wl-color-picker__preview"
      :style="{ '--wl-picker-color': selected ?? 'transparent' }"
      aria-hidden="true"
    ></span>
    <button
      v-if="hasPanel"
      v-bind="section('trigger')"
      type="button"
      class="wl-color-picker__trigger"
      :disabled="locked"
      :aria-label="paletteName"
      aria-haspopup="dialog"
      :aria-expanded="visible"
      :aria-controls="visible ? panelId : undefined"
      @click="visible ? close() : open(true)"
    ></button>
    <Teleport to="body">
      <Transition
        name="wl-pop-motion"
        :css="motion"
        @before-leave="markOverlayLeaving"
        @before-enter="restoreOverlayEntering"
        @leave-cancelled="restoreOverlayEntering"
      >
        <!-- Tab at a portal boundary returns to the field instead of jumping to the end of body. -->
        <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -->
        <div
          v-if="visible"
          :id="panelId"
          ref="panel"
          v-bind="section('panel')"
          class="wl-color-picker__panel"
          :data-size="size"
          :style="style"
          role="dialog"
          :aria-label="paletteName"
          @focusout="leave"
          @keydown.tab="onPanelTab"
        >
          <ColorPickerControls
            v-if="custom || alpha"
            :value="hsva"
            :custom="custom"
            :alpha="alpha"
            :pt="pt"
            @change="changeColor"
          />
          <div
            v-if="swatches.length"
            v-bind="section('grid')"
            class="wl-color-picker__grid"
            role="listbox"
            :aria-label="paletteName"
          >
            <button
              v-for="(hex, index) in swatches"
              :key="index"
              v-bind="section('swatch', { selected: isSelected(hex), disabled })"
              type="button"
              role="option"
              class="wl-color-picker__sw"
              :class="{ 'is-selected': isSelected(hex) }"
              :style="{ backgroundColor: hex }"
              :aria-selected="isSelected(hex)"
              :disabled="locked"
              :tabindex="index === focusedIndex ? 0 : -1"
              :aria-label="hex"
              :title="hex"
              @click="select(hex)"
              @focus="focusedIndex = index"
              @keydown="onSwatchKeydown($event, index)"
            ></button>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>
