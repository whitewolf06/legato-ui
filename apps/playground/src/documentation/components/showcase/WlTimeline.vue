<script setup lang="ts">
import { WlPill, WlTimeline } from "legato-ui";
import { computed } from "vue";
import { usePlaygroundI18n } from "../../../i18n";

const { t } = usePlaygroundI18n();
const stages = computed(() => [
  { key: "received", title: t("examples.release14.received"), datetime: "2026-11-28", dateLabel: t("examples.release14.firstDate") },
  { key: "approved", title: t("examples.release14.approved"), datetime: "2026-11-29", dateLabel: t("examples.release14.secondDate"), description: t("examples.release14.approvedDetail") },
  { key: "delivery", title: t("examples.release14.deliveryPlanned"), datetime: "2026-11-30", dateLabel: t("examples.release14.thirdDate") }
]);
</script>

<template>
  <WlTimeline :items="stages">
    <template #content="{ item }">
      <div class="wl-stack" data-space="xs">
        <div class="wl-inline" data-space="sm">
          <strong>{{ item.title }}</strong>
          <WlPill v-if="item.key === 'delivery'" tone="info" :label="t('examples.release14.nextStage')" />
        </div>
        <p v-if="item.description" class="wl-text-small wl-text-muted">{{ item.description }}</p>
      </div>
    </template>
  </WlTimeline>
</template>
