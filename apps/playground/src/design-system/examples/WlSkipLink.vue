<script setup lang="ts">
import { WlSkipLink } from "legato-ui";
import { useWlId } from "legato-ui/composables";
import { usePlaygroundI18n } from "../../i18n";

defineProps<{ preview?: Record<string, unknown> }>();
const { t } = usePlaygroundI18n();
const target = "search-results-" + useWlId();
</script>

<template>
  <div class="wl-stack" data-space="sm">
    <WlSkipLink :target="target" :label="t('documentation.strings.guideLink')" v-bind="preview" />
    <span>{{ t("documentation.strings.skipHint") }}</span>
    <h3 :id="target">{{ t("documentation.strings.mainResults") }}</h3>
  </div>
</template>
