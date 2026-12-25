<script setup lang="ts">
import { usePlaygroundI18n } from "../../i18n";
defineProps<{ preview?: Record<string, unknown> }>();
const { t } = usePlaygroundI18n();
import { WlColorPicker } from "legato-ui";
import { ref } from "vue";
const value = ref("#6754d9e6");
</script>

<template>
  <WlColorPicker
    v-model="value"
    alpha
    :palette-label="t('examples.material_color_0028')"
    :input-label="t('examples.material_color_hex_code_0029')"
    v-bind="preview"
  />
</template>
