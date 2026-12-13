<script setup lang="ts">
import { wlManifest } from "legato-ui";
import {
  type Component, computed, defineAsyncComponent, defineComponent, h, onErrorCaptured, ref, watch
} from "vue";

const categories: Record<string, string> = {
  actions: "Действия", inputs: "Ввод данных", containers: "Контейнеры", data: "Данные",
  navigation: "Навигация", feedback: "Обратная связь", composites: "Составные компоненты", misc: "Разное"
};
const modules = import.meta.glob<{ default: Component }>("../src/design-system/examples/*.vue");
const catalog = [...wlManifest].sort((a, b) => a.name.localeCompare(b.name, "en"));
const params = new URLSearchParams(window.location.search);
const theme = ref(document.documentElement.dataset.wlTheme || "legato");
const review = computed(() => "/qa/?theme=" + encodeURIComponent(theme.value) + "#layout");
const selectedSize = ref(params.get("size") || "");
const selectedDensity = ref(params.get("density") || "");
const pageSize = 6;
const query = ref(params.get("q") || "");
const category = ref(params.get("category") || "");
const filtered = computed(() => {
  const term = query.value.trim().toLowerCase();
  return catalog.filter((item) => (!category.value || item.category === category.value)
    && (!term || item.name.toLowerCase().includes(term) || categories[item.category]?.toLowerCase().includes(term)));
});
const pageCount = computed(() => Math.ceil(filtered.value.length / pageSize));
const requested = Number(params.get("catalogPage"));
const page = ref(Number.isInteger(requested) ? Math.max(0, Math.min(requested, pageCount.value - 1)) : 0);
const cards = computed(() => filtered.value.slice(page.value * pageSize, (page.value + 1) * pageSize));
watch([query, category], () => {
  page.value = 0;
});
watch([page, query, category, theme, selectedSize, selectedDensity], () => {
  const url = new URL(location.href);
  const settings = {
    catalogPage: String(page.value), q: query.value, category: category.value,
    theme: theme.value, size: selectedSize.value, density: selectedDensity.value
  };
  for (const [name, value] of Object.entries(settings)) {
    if (value) url.searchParams.set(name, value);
    else url.searchParams.delete(name);
  }
  document.documentElement.dataset.wlTheme = theme.value;
  document.documentElement.style.colorScheme = ["graphite", "legato-dark"].includes(theme.value) ? "dark" : "light";
  history.replaceState(history.state, "", url);
});

// Some size props are pixel counts. Named sizes apply only to compatible controls.
function preview(item: typeof catalog[number]): Record<string, string> {
  const result: Record<string, string> = {};
  const size = selectedSize.value;
  const density = selectedDensity.value;
  const sizeSpec = item.props.find((prop) => prop.name === "size");
  if (sizeSpec && size && ["sm", "md", "lg"].includes(size)) {
    const type = sizeSpec.typescriptType ?? "";
    const allowed = sizeSpec.values ?? (
      ["WlSize", "WlSizeSm", "WlOverlaySize", "WlSpinnerSize"].includes(type)
        ? ["sm", "md", "lg"]
        : ["WlSwitchSize", "WlColorPickerSize"].includes(type) ? ["sm", "md"] : type.split(" | ").map((value) => value.replace(/"/g, ""))
    );
    if (allowed.includes(size)) result.size = size;
  }
  if ((density === "compact" || density === "default") && item.props.some((prop) => prop.name === "density")) {
    result.density = density;
  }
  return result;
}

// A broken demo should leave the other five examples and page controls usable.
const Example = defineComponent({
  props: {
    name: { type: String, required: true },
    settings: { type: Object, required: true }
  },
  setup(card) {
    const load = modules["../src/design-system/examples/" + card.name + ".vue"];
    const error = ref("");
    const example = load && defineAsyncComponent({
      loader: load,
      delay: 0,
      loadingComponent: () => h("span", { role: "status", "data-example-pending": card.name }, "Загружаем пример…")
    });
    onErrorCaptured((cause) => {
      error.value = cause instanceof Error ? cause.message : String(cause);
      return false;
    });
    return () => {
      if (!example || error.value) {
        return h("p", { role: "alert", "data-example-error": card.name }, [
          h("strong", "Не удалось показать " + card.name + ". "),
          error.value || "Файл примера отсутствует."
        ]);
      }
      return h(example, { preview: card.settings });
    };
  }
});
</script>

<template>
  <div class="review-catalog">
    <div class="catalog-controls">
      <h1>Каталог компонентов</h1>
      <label>
        Тема
        <select v-model="theme">
          <option value="legato">Legato</option>
          <option value="legato-dark">Legato Dark</option>
          <option value="white">Classic</option>
          <option value="graphite">Classic Dark</option>
        </select>
      </label>
      <label>
        Размер
        <select v-model="selectedSize">
          <option value="">Как в примере</option>
          <option v-for="size in ['sm', 'md', 'lg']" :key="size">{{ size }}</option>
        </select>
      </label>
      <label>
        Плотность
        <select v-model="selectedDensity">
          <option value="">Как в примере</option>
          <option value="default">Обычная</option>
          <option value="compact">Компактная</option>
        </select>
      </label>
    </div>
    <div class="catalog-controls">
      <label>
        Найти компонент
        <input v-model="query" type="search" placeholder="Например, WlButton" />
      </label>
      <label>
        Категория
        <select v-model="category">
          <option value="">Все категории</option>
          <option v-for="(title, key) in categories" :key="key" :value="key">
            {{ title }} · {{ catalog.filter((item) => item.category === key).length }}
          </option>
        </select>
      </label>
      <span role="status">Найдено {{ filtered.length }} из {{ catalog.length }}</span>
      <a class="catalog-return" :href="review">К приёмке</a>
    </div>
    <nav v-if="pageCount > 1" class="catalog-navigation" aria-label="Страницы каталога">
      <button type="button" :disabled="page === 0" @click="page--">Назад</button>
      <select v-model="page" aria-label="Страница каталога">
        <option v-for="number in pageCount" :key="number" :value="number - 1">
          {{ number }} из {{ pageCount }}
        </option>
      </select>
      <button type="button" :disabled="page + 1 >= pageCount" @click="page++">Дальше</button>
    </nav>
    <div v-if="cards.length" class="catalog-cards">
      <article
        v-for="item in cards"
        :key="item.name"
        class="catalog-card"
        :data-example="item.name"
      >
        <header class="catalog-caption">
          <h3>{{ item.name }}</h3>
          <span>{{ categories[item.category] }}</span>
        </header>
        <div class="catalog-preview">
          <Example :name="item.name" :settings="preview(item)" />
        </div>
      </article>
    </div>
    <p v-else>Совпадений нет. Измените запрос или выберите другую категорию.</p>
  </div>
</template>

<style scoped>
.review-catalog { display: grid; gap: 1rem; min-width: 0; }
.catalog-controls, .catalog-navigation, .catalog-caption { display: flex; align-items: center; gap: .75rem; flex-wrap: wrap; }
.catalog-controls { align-items: end; }
.catalog-controls h1 { font-size: 1.5rem; line-height: 1.2; margin: 0 1rem 0 0; }
.catalog-controls label { display: grid; gap: .3rem; min-width: 0; flex: 1 1 13rem; font-size: .875rem; }
.catalog-controls span, .catalog-caption span { font-size: .8rem; color: var(--wl-text-2); }
.catalog-controls span, .catalog-return { padding-block: .5rem; }
.catalog-return { color: var(--wl-text-accent); font-size: .875rem; }
.catalog-controls input, .catalog-controls select, .catalog-navigation button, .catalog-navigation select {
  min-width: 0;
  padding: .45rem .75rem;
  border-radius: var(--wl-corner-control);
  border: 1px solid var(--wl-border);
  color: var(--wl-text);
  background: var(--wl-bg-raised);
  font: inherit;
}
.catalog-navigation { font-size: .875rem; }
.catalog-navigation button { cursor: pointer; }
.catalog-navigation button:disabled { opacity: .5; cursor: default; }
.catalog-controls :focus-visible, .catalog-navigation :focus-visible { outline: 2px solid var(--wl-focus-color); outline-offset: 2px; }
.catalog-cards { display: grid; gap: 1rem; grid-template-columns: repeat(auto-fit, minmax(min(100%, 24rem), 1fr)); }
.catalog-card { min-width: 0; background: var(--wl-bg-raised); border-radius: var(--wl-radius-lg); border: 1px solid var(--wl-border); }
.catalog-caption { justify-content: space-between; padding: .85rem 1rem; border-bottom: 1px solid var(--wl-border); }
.catalog-caption h3 { font-size: 1rem; margin: 0; }
.catalog-preview { min-width: 0; padding: 1rem; overflow-wrap: anywhere; }
.catalog-card:is([data-example="WlBadge"], [data-example="WlPill"], [data-example="WlTag"], [data-example="WlChip"]) :deep(.wl-stack) {
  align-items: flex-start;
}
.catalog-preview :deep([data-example-error]) { margin: 0; color: var(--wl-text); }
</style>
