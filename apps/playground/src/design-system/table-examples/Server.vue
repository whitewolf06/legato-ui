<script setup lang="ts">
import { WlButton, WlDataTable, type WlDataTableColumn } from "legato-ui";
import { computed, onBeforeUnmount, ref } from "vue";
import { usePlaygroundI18n } from "../../i18n";

defineProps<{ preview?: Record<string, unknown> }>();
const { t } = usePlaygroundI18n();
interface Order { id: number; total: number }
const columns = computed<WlDataTableColumn<Order>[]>(() => [
  { key: "id", label: t("documentation.strings.virtualOrder") },
  { key: "total", label: t("documentation.strings.virtualTotal"), numeric: true }
]);
const rows = ref<Order[]>([{ id: 1, total: 80 }, { id: 2, total: 34 }]);
const page = ref(1);
const busy = ref(false);
const failed = ref(false);
const cancelled = ref(false);
let active: AbortController | undefined;

// Replace the simulated server with fetch(url, { signal }) in an application.
function fetchPage(number: number, signal: AbortSignal, fail: boolean): Promise<Order[]> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      if (fail) reject(new Error("Service unavailable"));
      else resolve([{ id: number * 2 - 1, total: number * 80 }, { id: number * 2, total: number * 34 }]);
    }, 1000);
    signal.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(signal.reason);
    }, { once: true });
  });
}

async function nextPage(fail = false) {
  active?.abort();
  const request = new AbortController();
  active = request;
  busy.value = true;
  cancelled.value = false;
  failed.value = false;
  try {
    const result = await fetchPage(page.value + 1, request.signal, fail);
    if (request !== active) return;
    rows.value = result;
    page.value++;
  } catch {
    if (request !== active) return;
    cancelled.value = request.signal.aborted;
    failed.value = !cancelled.value;
  } finally {
    if (request === active) {
      active = undefined;
      busy.value = false;
    }
  }
}
onBeforeUnmount(() => active?.abort());
</script>

<template>
  <div class="wl-stack" data-space="sm">
    <WlDataTable
      :value="rows"
      :columns="columns"
      :loading="busy"
      row-key="id"
      :aria-label="t('documentation.strings.tableServer')"
      v-bind="preview"
    />
    <div class="wl-inline" data-space="sm">
      <WlButton :disabled="busy" @click="nextPage()">
        {{ failed ? t("documentation.strings.tableRetry") : t("documentation.strings.tableNext") }}
      </WlButton>
      <WlButton :disabled="busy" @click="nextPage(true)">{{ t("documentation.strings.tableSimulate") }}</WlButton>
      <WlButton v-if="busy" @click="active?.abort()">{{ t("documentation.strings.tableCancel") }}</WlButton>
    </div>
    <span role="status">
      {{ failed ? t("documentation.strings.tableFailure") : cancelled ? t("documentation.strings.tableCancelled") : "" }}
    </span>
  </div>
</template>
