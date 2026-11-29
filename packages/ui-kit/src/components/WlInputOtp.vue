<script setup lang="ts">
import { type AriaAttributes, computed, ref, useAttrs } from "vue";
import type { WlPt } from "../pt-types";
import { mergeWlAttrs, useWlPt } from "../config";
import { splitInputAttrs } from "../utils/inputAttrs";

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<{
  /** Number of digits in the code. */
  length?: number;
  /** Prevent entry and exclude the value from form submission. */
  disabled?: boolean;
  /** Expose an invalid state on the native input. */
  invalid?: boolean;
  /** Attributes for the wrapper, native input and visual cells. */
  pt?: WlPt<"inputOtp">;
}>(), { length: 6 });

const emit = defineEmits<{
  /** Emitted after user input completes the required number of digits. */
  complete: [code: string];
}>();
const model = defineModel<string>({ default: "" });
const input = ref<HTMLInputElement>();
const start = ref(0);
const end = ref(0);
const count = computed(() => Number.isFinite(props.length) ? Math.max(1, Math.trunc(props.length)) : 6);
const sanitize = (value: string): string => value.replace(/\D/g, "").slice(0, count.value);
const value = computed(() => sanitize(model.value ?? ""));
const section = useWlPt("inputOtp", computed(() => props.pt));
const attrs = useAttrs();
const forwarded = computed(() => splitInputAttrs(attrs));
const controlAttrs = computed(() => mergeWlAttrs({ autocomplete: "one-time-code" }, section("input"), forwarded.value.inputAttrs));
const ariaInvalid = computed(() => props.invalid || controlAttrs.value["aria-invalid"] as AriaAttributes["aria-invalid"]);

function updateSelection(): void {
  start.value = input.value?.selectionStart ?? 0;
  end.value = input.value?.selectionEnd ?? start.value;
}

function write(raw: string, caret: number): void {
  const control = input.value;
  if (!control || control.readOnly || props.disabled) return;
  const digits = raw.replace(/\D/g, "");
  const position = sanitize(raw.slice(0, caret)).length;
  const overflow = Math.max(0, digits.length - count.value);
  // Replace the digits following the edit when the code has no room to grow.
  const next = digits.slice(0, position) + digits.slice(position + overflow);
  if (control.value !== next) control.value = next;
  if (control.selectionStart !== position || control.selectionEnd !== position) control.setSelectionRange(position, position);
  updateSelection();
  if (next !== value.value) {
    model.value = next;
    if (next.length === count.value) emit("complete", next);
  }
}

function onInput(): void {
  if (input.value) write(input.value.value, input.value.selectionStart ?? input.value.value.length);
}

function onClick(event: MouseEvent): void {
  const control = input.value;
  if (control && event.detail === 1 && control.selectionStart === control.selectionEnd) {
    const cells = Array.from(control.parentElement?.querySelectorAll(".wl-input-otp__cell") ?? []);
    const index = cells.findIndex((cell) => {
      const { left, right, top, bottom } = cell.getBoundingClientRect();
      return left <= event.clientX && event.clientX <= right && top <= event.clientY && event.clientY <= bottom;
    });
    if (index >= 0) {
      const position = Math.min(index, control.value.length);
      control.setSelectionRange(position, position);
    }
  }
  updateSelection();
}

function onPaste(event: ClipboardEvent): void {
  const control = input.value;
  const text = event.clipboardData?.getData("text");
  if (!control || text === undefined || control.readOnly || props.disabled) return;
  event.preventDefault();
  const digits = sanitize(text);
  if (!digits) return;
  if (digits.length === count.value) {
    write(digits, digits.length);
    return;
  }
  const from = control.selectionStart ?? value.value.length;
  const to = control.selectionEnd ?? from;
  write(value.value.slice(0, from) + digits + value.value.slice(to), from + digits.length);
}

defineExpose({ focus: (): void => input.value?.focus() });
</script>

<template>
  <div
    v-bind="mergeWlAttrs(section('root'), forwarded.rootAttrs)"
    class="wl-input-otp"
    data-wl="input-otp"
    :data-invalid="invalid || undefined"
    :data-disabled="disabled || undefined"
  >
    <input
      ref="input"
      v-bind="controlAttrs"
      class="wl-input-otp__input"
      type="text"
      inputmode="numeric"
      :value="value"
      :disabled="disabled"
      :aria-invalid="ariaInvalid"
      @input="onInput"
      @change="onInput"
      @paste="onPaste"
      @focus="updateSelection"
      @select="updateSelection"
      @click="onClick"
      @keyup="updateSelection"
    />
    <span
      v-for="index in count"
      :key="index"
      v-bind="section('cell')"
      class="wl-input-otp__cell"
      :data-caret="index === Math.min(start + 1, count) && start === end || undefined"
      :data-selected="start < index && index <= end || undefined"
      aria-hidden="true"
    >{{ value[index - 1] }}</span>
  </div>
</template>
