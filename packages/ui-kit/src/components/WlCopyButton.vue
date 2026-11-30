<script setup lang="ts">
import { computed, onBeforeUnmount, ref, useAttrs } from "vue";
import type { WlPt } from "../pt-types";
import type { WlButtonVariant, WlSize } from "../types";
import { useWlClipboard } from "../composables/useWlClipboard";
import { mergeWlAttrs, useWlLocale, useWlPt } from "../config";
import { splitInputAttrs } from "../utils/inputAttrs";
import WlButton from "./WlButton.vue";
import WlIcon from "./WlIcon.vue";

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<{
  /** Plain text sent to the browser clipboard after user activation. */
  text: string;
  /** Visible button label and fallback accessible name. */
  label?: string;
  /** Accessible action name, particularly for icon-only use. */
  ariaLabel?: string;
  /** Show only the icon. */
  iconOnly?: boolean;
  /** Visual treatment of the button. */
  variant?: WlButtonVariant;
  /** Size of the button. */
  size?: WlSize;
  /** Prevent activation. */
  disabled?: boolean;
  /** Attributes for the wrapper, native button and live status. */
  pt?: WlPt<"copyButton">;
}>(), { variant: "secondary", size: "md" });

const emit = defineEmits<{
  /** The actual text successfully copied. */
  copied: [text: string];
  /** The attempted text when copying fails or is unavailable. */
  error: [text: string];
}>();

defineSlots<{
  /** Replace button text. Receives the current copy feedback state. */
  default?(props: { copied: boolean }): unknown;
}>();

const locale = useWlLocale();
const attrs = useAttrs();
const forwarded = computed(() => splitInputAttrs(attrs));
const section = useWlPt("copyButton", computed(() => props.pt));
const buttonAttrs = computed(() => mergeWlAttrs(
  props.iconOnly ? { "aria-label": props.label ?? locale.value.copy } : {},
  section("button"),
  forwarded.value.inputAttrs,
  props.ariaLabel === undefined ? {} : { "aria-label": props.ariaLabel }
));
const { copied, copy } = useWlClipboard();
const failed = ref(false);
let generation = 0;
onBeforeUnmount(() => generation++);

async function copyText(): Promise<void> {
  const request = ++generation;
  const text = props.text;
  failed.value = false;
  const success = await copy(text);
  if (request !== generation) return;
  failed.value = !success;
  if (success) emit("copied", text);
  else emit("error", text);
}
</script>

<template>
  <span
    v-bind="mergeWlAttrs(section('root'), forwarded.rootAttrs)"
    class="wl-copy-button"
    data-wl="copy-button"
    :data-size="size"
    :data-variant="variant"
  >
    <WlButton
      v-bind="buttonAttrs"
      type="button"
      :size="size"
      :variant="variant"
      :disabled="disabled"
      @click="copyText"
    >
      <template #icon><WlIcon :name="copied ? 'check' : 'copy'" /></template>
      <template v-if="!iconOnly" #default><slot :copied="copied">{{ copied ? locale.copied : (label ?? locale.copy) }}</slot></template>
    </WlButton>
    <span v-bind="section('status')" class="wl-visually-hidden" role="status">
      {{ copied ? locale.copied : failed ? locale.copyFailed : "" }}
    </span>
  </span>
</template>
