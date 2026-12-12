<script setup lang="ts">
import { WlVisuallyHidden } from "legato-ui";
import { usePlaygroundI18n } from "../../i18n";

const props = defineProps<{ preview?: Record<string, unknown> }>();
const { t } = usePlaygroundI18n();

</script>

<template>
  <div class="wl-stack" data-space="sm">
    <span>{{ t("documentation.strings.hiddenLink") }}</span>
    <WlVisuallyHidden focusable v-bind="preview">
      <a v-if="props.preview?.focusable !== false" href="https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/">{{ t("documentation.strings.helpLink") }}</a>
      <span v-else>{{ t("documentation.strings.helpLink") }}</span>
    </WlVisuallyHidden>
  </div>
</template>
