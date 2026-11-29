<script setup lang="ts">
import { WlButton, WlVirtualList } from "legato-ui";
import { ref } from "vue";
import { usePlaygroundI18n } from "../../i18n";

defineProps<{ preview?: Record<string, unknown> }>();
const { t } = usePlaygroundI18n();
const items = Array.from({ length: 10000 }, (_, index) => ({ id: index + 1 }));
const list = ref<{ scrollToIndex(index: number, options?: { align: "start" | "end" }): void }>();
</script>

<template>
  <div class="wl-stack" data-space="sm">
    <div class="wl-inline" data-space="sm">
      <WlButton size="sm" @click="list?.scrollToIndex(0, { align: 'start' })">{{ t('documentation.strings.virtualFirst') }}</WlButton>
      <WlButton size="sm" @click="list?.scrollToIndex(items.length - 1, { align: 'end' })">
        {{ t('documentation.strings.virtualLast') }}
      </WlButton>
    </div>
    <WlVirtualList
      ref="list"
      :items="items"
      item-key="id"
      :item-height="36"
      :height="252"
      :aria-label="t('documentation.strings.virtualListDescription')"
      v-bind="preview"
    >
      <template #default="{ item }">
        <div class="virtual-record">{{ t('documentation.strings.virtualRecord') }} {{ item.id }}</div>
      </template>
    </WlVirtualList>
  </div>
</template>

<style scoped>
.virtual-record {
  display: flex;
  align-items: center;
  height: 100%;
  padding-inline: var(--wl-space-sm);
  border-bottom: 1px solid var(--wl-border);
}
</style>
