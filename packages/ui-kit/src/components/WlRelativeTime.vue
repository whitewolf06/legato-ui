<script setup lang="ts">
/** @since 1.5.0 */
import { computed, onMounted, ref, watch } from "vue";
import type { WlPt } from "../pt-types";
import { useWlLocale, useWlPt } from "../config";
import { formatWlRelativeTime } from "../utils/date";

const props = withDefaults(defineProps<{
  /** Date or Unix timestamp in milliseconds. */
  value: Date | number;
  /** Supplying a reference instant fixes the clock, including during SSR. */
  now?: Date | number;
  /** Automatic refresh interval in milliseconds. Set to zero for a single reading. */
  interval?: number;
  /** Locale used by Intl.RelativeTimeFormat. */
  locale?: string;
  /** Attributes of the time element. */
  pt?: WlPt<"relativeTime">;
}>(), { interval: 60000 });
defineSlots<{
  /** Formatted text and the corresponding machine-readable date. */
  default?(props: { text: string; datetime?: string }): unknown;
}>();
const section = useWlPt("relativeTime", computed(() => props.pt));
const configLocale = useWlLocale();
const clock = ref<number>();
const date = computed(() => new Date(Number(props.value)));
const datetime = computed(() => Number.isFinite(date.value.getTime()) ? date.value.toISOString() : undefined);
const text = computed(() => {
  const reference = props.now ?? clock.value;
  if (!datetime.value) return "";
  if (reference === undefined) return datetime.value;
  return formatWlRelativeTime(props.locale ?? configLocale.value.localeCode, date.value, reference);
});

onMounted(() => {
  watch([() => props.now, () => props.interval], ([now, interval], _, cleanup) => {
    if (now !== undefined) return;
    clock.value = Date.now();
    if (!Number.isFinite(interval) || interval <= 0) return;
    const timer = setInterval(() => {
      clock.value = Date.now();
    }, interval);
    cleanup(() => clearInterval(timer));
  }, { immediate: true });
});
</script>

<template>
  <time
    v-bind="section('root')"
    class="wl-relative-time"
    data-wl="relative-time"
    :datetime="datetime"
  >
    <slot :text="text" :datetime="datetime">{{ text }}</slot>
  </time>
</template>
