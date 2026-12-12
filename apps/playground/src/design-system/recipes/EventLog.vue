<script setup lang="ts">
import { WlButton, WlEmpty, WlInput, WlPagination, WlSelect, WlSwitch, WlTag, WlVirtualList } from "legato-ui";
import { computed, ref, watch } from "vue";
import { usePlaygroundI18n } from "../../i18n";

const { t } = usePlaygroundI18n();
const search = ref("");
const level = ref<string | null>("all");
const wrap = ref(false);
const list = ref<{ scrollToOffset(offset: number): void } | null>(null);
const rowHeight = 64;
const pageSize = 8;

const levels = computed(() => [
  { value: "all", label: t("examples.eventLogAll") },
  { value: "info", label: t("examples.eventLogInfo") },
  { value: "warning", label: t("examples.eventLogWarning") },
  { value: "danger", label: t("examples.eventLogError") }
]);

const events = computed(() => {
  const samples = [
    { tone: "warning", message: t("examples.eventLogSlow") },
    { tone: "info", message: t("examples.eventLogSaved") },
    { tone: "danger", message: t("examples.eventLogFailed") },
    { tone: "info", message: t("examples.eventLogStarted") },
    { tone: "info", message: t("examples.eventLogReady") }
  ] as const;
  const labels = new Map(levels.value.map(({ value, label }) => [value, label]));
  const count = 10_000;
  return Array.from({ length: count }, (_, index) => {
    const id = count - index;
    const time = new Date((12 * 3600 - index) * 1000).toISOString().slice(11, 19);
    const { tone, message } = samples[index % samples.length]!;
    const label = labels.get(tone);
    const text = `#${id} ${time} ${label} ${message}`.toLowerCase();
    return { id, time, tone, label, message, text };
  });
});

const filtered = computed(() => {
  const query = search.value.trim().toLowerCase();
  const filter = level.value;
  return events.value.filter((entry) =>
    (!filter || filter === "all" || entry.tone === filter) && entry.text.includes(query)
  );
});

// Keep the first visible record on the page when switching layouts.
const position = ref(0);
const page = computed({
  get: () => Math.floor(position.value / pageSize) + 1,
  set: (value: number) => { position.value = (value - 1) * pageSize; }
});
const pageCount = computed(() => Math.ceil(filtered.value.length / pageSize));
const first = computed(() => (page.value - 1) * pageSize);
const rows = computed(() => filtered.value.slice(first.value, first.value + pageSize));

function rememberPosition(event: Event): void {
  const offset = (event.currentTarget as HTMLElement).scrollTop;
  position.value = Math.max(0, Math.floor(offset / rowHeight));
}

watch(filtered, () => {
  position.value = 0;
  list.value?.scrollToOffset(0);
});
watch(wrap, () => {
  list.value?.scrollToOffset(position.value * rowHeight);
}, { flush: "post" });

function clearFilters(): void {
  search.value = "";
  level.value = "all";
}
</script>

<template>
  <section class="wl-stack event-log" data-space="md" :aria-label="t('examples.eventLogTitle')">
    <div class="event-log__filters">
      <WlInput
        v-model="search"
        type="search"
        clearable
        :aria-label="t('examples.eventLogSearch')"
        :placeholder="t('examples.eventLogSearch')"
      />
      <WlSelect
        v-model="level"
        :options="levels"
        option-label="label"
        option-value="value"
        :aria-label="t('examples.eventLogLevel')"
      />
    </div>
    <div class="wl-inline" data-space="md">
      <WlSwitch v-model="wrap">{{ t("examples.eventLogWrap") }}</WlSwitch>
      <span role="status" class="wl-text-small wl-text-muted">
        {{ t("examples.eventLogFound") }} {{ filtered.length }} {{ t("examples.of_0201") }} {{ events.length }}
        <template v-if="wrap && filtered.length">
          {{ t("examples.page_0200") }} {{ page }} {{ t("examples.of_0201") }} {{ pageCount }}
        </template>
      </span>
    </div>
    <WlEmpty v-if="!filtered.length" icon="search" :title="t('examples.eventLogEmpty')">
      <template #action><WlButton @click="clearFilters">{{ t("examples.eventLogReset") }}</WlButton></template>
    </WlEmpty>
    <template v-else-if="wrap">
      <WlPagination
        v-if="pageCount > 1"
        v-model:page="page"
        compact
        :page-count="pageCount"
      />
      <ol class="event-log__entries" :start="first + 1" :aria-label="t('examples.eventLogTitle')">
        <li v-for="entry in rows" :key="entry.id" class="event-log__row">
          <div class="event-log__meta">
            <time>{{ entry.time }}</time>
            <WlTag size="sm" :tone="entry.tone">{{ entry.label }}</WlTag>
            <span>#{{ entry.id }}</span>
          </div>
          <div class="event-log__message">{{ entry.message }}</div>
        </li>
      </ol>
    </template>
    <WlVirtualList
      v-else
      ref="list"
      class="event-log__entries"
      :items="filtered"
      item-key="id"
      :height="rowHeight * 5"
      :item-height="rowHeight"
      :aria-label="t('examples.eventLogTitle')"
      :pt="{ root: { onScroll: rememberPosition } }"
    >
      <template #default="{ item }">
        <div class="event-log__row event-log__row--compact">
          <div class="event-log__meta">
            <time>{{ item.time }}</time>
            <WlTag size="sm" :tone="item.tone">{{ item.label }}</WlTag>
            <span>#{{ item.id }}</span>
          </div>
          <div class="event-log__summary" :title="item.message">{{ item.message }}</div>
        </div>
      </template>
    </WlVirtualList>
  </section>
</template>

<style scoped>
.event-log { min-width: 0; }
.event-log__filters { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr)); gap: var(--wl-space-sm); }
.event-log__entries {
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 1px solid var(--wl-border);
  border-radius: var(--wl-radius-sm);
  list-style: none;
}
.event-log__row { padding: var(--wl-space-sm) var(--wl-space-md); border-bottom: 1px solid var(--wl-border); }
.event-log__row--compact {
  display: grid;
  align-content: center;
  grid-template-columns: minmax(0, 1fr);
  box-sizing: border-box;
  height: 100%;
  padding-block: 0;
}
.event-log__meta {
  display: flex;
  align-items: center;
  gap: var(--wl-space-sm);
  color: var(--wl-text-muted);
  font-size: var(--wl-type-small-size);
  font-variant-numeric: tabular-nums;
}
.event-log__message { overflow-wrap: anywhere; white-space: pre-wrap; }
.event-log__summary { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
</style>
