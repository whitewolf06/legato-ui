<script setup lang="ts">
import { WlButton, WlRelativeTime } from "legato-ui";
import { ref } from "vue";
import { usePlaygroundI18n } from "../../i18n";

defineProps<{ preview?: Record<string, unknown> }>();
const { t } = usePlaygroundI18n();
const reference = Date.UTC(2026, 0, 1, 12);
const value = ref(reference - 3600000);
const now = ref<number | undefined>(reference);
function startClock() {
  now.value = undefined;
  value.value = Date.now();
}
</script>

<template>
  <div class="wl-inline" data-space="md">
    <WlRelativeTime
      :value="value"
      :now="now"
      :interval="1000"
      v-bind="preview"
    />
    <WlButton size="sm" @click="value -= 3600000">{{ t("documentation.strings.relativePast") }}</WlButton>
    <WlButton size="sm" @click="startClock">{{ t("documentation.strings.relativeNow") }}</WlButton>
  </div>
</template>
