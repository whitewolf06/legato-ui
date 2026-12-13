<script setup lang="ts">
import * as ui from "legato-ui";
import { type Component, computed, defineComponent, h, nextTick, type PropType, ref } from "vue";

const props = defineProps<{ hasReference: boolean }>();
const q = new URLSearchParams(location.search);
const mode = q.has("capture");
const before = props.hasReference && q.has("previous");
const theme = ref(q.get("theme") || "legato");

function changeTheme() {
  document.documentElement.dataset.wlTheme = theme.value;
}

const labels = [
  "Панель", "Выбор", "Другое", "Йога и уют", "выход", "Готово", "ЗАКАЗ", "Счёт № 17",
  "Apply", "Copy", "128,50", "Щука у ёлки", "Привет", "Сохранить", "Копировать", "Отмена"
];
const available = ["sm", "md", "lg"] as const;
const size = ref(available.find((v) => v === q.get("size")) ?? "md");
const density = ref<"default" | "compact">(q.get("density") === "compact" ? "compact" : "default");
const custom = ref(q.get("label") || "Панель");
const font = ref(q.get("font") || "Legato");
const scale = ref(Number(q.get("scale")) || 100);
const showGuide = ref(!mode);
const search = ref(q.get("search") || "");
const slice = ref(Number(q.get("slice")) || 0);
const variants = computed(() => mode ? labels.slice(slice.value * 4, slice.value * 4 + 4) : [custom.value]);
const leading = ref(q.get("leading") || "1.45");
const offset = ref(Number(q.get("offset")) || 0);

// Each tuple identifies one example, its frame and the optional inner text element.
const items = [
  ["WlButton", "Основная", ".wl-btn", ".wl-btn__label"],
  ["WlButton", "С иконкой", ".wl-btn", ".wl-btn__label"],
  ["WlButton", "Контурная", ".wl-btn", ".wl-btn__label"],
  ["WlCopyButton", "Копирование", ".wl-btn", ".wl-btn__label"],
  ["WlChip", "Обычный", ".wl-chip", ".wl-chip__label"],
  ["WlChip", "Удаление", ".wl-chip", ".wl-chip__label"],
  ["WlChip", "Счётчик", ".wl-chip__count", ".wl-chip__count-value"],
  ["WlTag", "Метка", ".wl-tag", ".wl-tag__text"],
  ["WlTag", "С иконкой", ".wl-tag", ".wl-tag__text"],
  ["WlPill", "Статус", ".wl-pill", ".wl-pill__label"],
  ["WlBadge", "Значение", ".wl-badge", ".wl-badge__value"],
  ["WlKbd", "Клавиша", ".wl-kbd__key"],
  ["WlInput", "Текст", "input"],
  ["WlInput", "Подсказка", "input"],
  ["WlInput", "Очистка", "input"],
  ["WlPasswordInput", "Подсказка", "input"],
  ["WlPasswordInput", "Пароль", "input"],
  ["WlNumberInput", "Число", "input"],
  ["WlInputOtp", "Код", ".wl-input-otp__cell"],
  ["WlSelect", "Выбрано", ".wl-select", ".wl-select__label"],
  ["WlSelect", "Подсказка", ".wl-select", ".wl-select__label"],
  ["WlMultiSelect", "Список", ".wl-multiselect", ".wl-multiselect__label"],
  ["WlMultiSelect", "Чип", ".wl-multiselect__chip", ".wl-multiselect__chip-label"],
  ["WlAutocomplete", "Значение", "input"],
  ["WlAutocomplete", "Несколько", ".wl-multiselect__chip", ".wl-multiselect__chip-label"],
  ["WlTagsInput", "Поле", ".wl-tags-input", ".wl-tags-input__input"],
  ["WlTagsInput", "Чип", ".wl-tags-input__tag", ".wl-tags-input__label"],
  ["WlDatePicker", "Дата", ".wl-dp", "input"],
  ["WlTimePicker", "Время", ".wl-time-picker", "input"],
  ["WlDateTimePicker", "Дата", ".wl-dp", "input"],
  ["WlTreeSelect", "Узел", ".wl-tree-select", ".wl-tree-select__label"],
  ["WlSegmented", "Значение", ".wl-segmented__item"],
  ["WlTabs", "Вкладка", ".wl-tab"],
  ["WlNavItem", "Меню", ".wl-nav-item", ".wl-nav-item__label"],
  ["WlAvatar", "Инициалы", ".wl-avatar"],
  ["WlFilePicker", "Кнопка", ".wl-btn", ".wl-btn__label"],
  ["WlCheckbox", "Флажок", ".wl-checkline", ".wl-checkline__label"],
  ["WlRadio", "Кнопка", ".wl-checkline", ".wl-checkline__label"],
  ["WlSwitch", "Тумблер", ".wl-switch-wrap", ".wl-switch-wrap__label"],
  ["WlButtonGroup", "Группа", ".wl-btn", ".wl-btn__label"],
  ["WlFieldGroup", "Поле", "input"],
  ["WlMenu", "Пункт", ".wl-menu__link"],
  ["WlColorPicker", "HEX", ".wl-color-picker__hex"]
] as const;

type Spec = typeof items[number];

const visible = computed(() => {
  const query = search.value.toLowerCase();
  return items.filter(([name, variant]) => (name + " " + variant).toLowerCase().includes(query));
});

const Sample = defineComponent({
  props: {
    spec: { type: Array as unknown as PropType<Spec>, required: true },
    word: { type: String, required: true }
  },
  setup(sample) {
    return () => {
      const [name, variant] = sample.spec;
      const label = sample.word;
      const component = ui[name] as Component;
      const dimensions = { size: size.value, density: density.value };
      const named = { ...dimensions, "aria-label": label };
      const smallSize = size.value === "lg" ? "md" : size.value;
      const text = () => label;
      const icon = () => h(ui.WlIcon, { name: "check", size: 14 });

      switch (name) {
        case "WlButton":
          return h(component, {
            ...dimensions,
            variant: variant === "Контурная" ? "secondary" : "primary"
          }, {
            default: text,
            ...(variant === "С иконкой" ? { icon } : {})
          });
        case "WlButtonGroup":
          return h(component, dimensions, () => h(ui.WlButton, dimensions, text));
        case "WlChip":
          return h(component, {
            ...dimensions,
            removable: variant === "Удаление",
            count: variant === "Счётчик" ? 48 : undefined
          }, text);
        case "WlTag":
          return h(component, {
            ...dimensions,
            icon: variant === "С иконкой" ? "check" : undefined
          }, text);
        case "WlPill":
          return h(component, { dot: true, label });
        case "WlBadge":
          return h(component, { value: 42 });
        case "WlCopyButton":
          return h(component, { ...dimensions, text: label }, text);
        case "WlKbd":
          return h(component, { keys: [label] });
        case "WlSelect":
          return h(component, {
            ...named,
            modelValue: variant === "Подсказка" ? null : label,
            options: [label],
            placeholder: label
          });
        case "WlMultiSelect":
          return h(component, {
            ...named,
            modelValue: [label],
            options: [label],
            display: variant === "Чип" ? "chip" : "comma"
          });
        case "WlAutocomplete":
          return h(component, {
            ...named,
            suggestions: [label],
            multiple: variant === "Несколько",
            modelValue: variant === "Несколько" ? [label] : label,
            dropdown: true
          });
        case "WlTagsInput":
          return h(component, {
            ...named,
            modelValue: variant === "Чип" ? [label] : [],
            placeholder: label
          });
        case "WlInput":
          return h(component, {
            ...named,
            modelValue: variant === "Подсказка" ? "" : label,
            placeholder: label,
            clearable: variant === "Очистка"
          });
        case "WlPasswordInput":
          return h(component, {
            ...named,
            modelValue: variant === "Пароль" ? "1234567890" : "",
            placeholder: label
          });
        case "WlNumberInput":
          return h(component, { ...named, modelValue: 125 });
        case "WlInputOtp":
          return h(component, { length: 4, modelValue: "5230", "aria-label": "Код" });
        case "WlTreeSelect":
          return h(component, { modelValue: "a", nodes: [{ key: "a", label }], "aria-label": label });
        case "WlTimePicker":
          return h(component, { ...named, modelValue: "13:54", hourFormat: "24" });
        case "WlDateTimePicker":
          return h(component, { ...named, modelValue: "2026-08-12T13:54" });
        case "WlDatePicker":
          return h(component, { ...named, modelValue: "2026-08-12", showIcon: true });
        case "WlSegmented":
          return h(component, { ...named, options: [{ label, value: "x" }], modelValue: "x" });
        case "WlTabs":
          return h(component, { items: [{ key: "a", label }], modelValue: "a" });
        case "WlNavItem":
          return h(component, { ...dimensions, active: true, icon: "check", label });
        case "WlAvatar":
          return h(component, {
            size: size.value === "lg" ? 48 : size.value === "sm" ? 28 : 36,
            label: "АВ"
          });
        case "WlFilePicker":
          return h(component, { ...dimensions, chooseLabel: label });
        case "WlCheckbox":
        case "WlSwitch":
        case "WlRadio":
          return h(component, { ...dimensions, size: smallSize, value: "a" }, text);
        case "WlMenu":
          return h(component, { items: [{ key: "a", label }] });
        case "WlColorPicker":
          return h(component, { size: smallSize, modelValue: "#3168c5", inputLabel: "Цвет" });
        case "WlFieldGroup":
          return h(component, {}, {
            default: () => h(ui.WlInput, { ...named, modelValue: label }),
            prefix: () => "@"
          });
      }
    };
  }
});

const controls = computed(() => ({
  leading: leading.value,
  offset: offset.value,
  size: size.value,
  density: density.value,
  font: font.value,
  scale: scale.value,
  slice: slice.value
}));

const comparisonUrl = computed(() => {
  const params = new URLSearchParams(location.search);
  const settings = { ...controls.value, theme: theme.value, label: custom.value, search: search.value };
  for (const [key, value] of Object.entries(settings)) params.set(key, String(value));
  if (before) params.delete("previous");
  else params.set("previous", "1");
  return "?" + params;
});

type GridSettings = typeof controls.value & { theme: string };

async function setSpec(settings: GridSettings) {
  leading.value = settings.leading || "1.45";
  offset.value = settings.offset || 0;
  size.value = settings.size;
  density.value = settings.density;
  font.value = settings.font;
  scale.value = settings.scale;
  slice.value = settings.slice;
  document.documentElement.dataset.wlTheme = settings.theme;
  await nextTick();
  await document.fonts.ready;
}

if (mode) Object.assign(window, { setSpec });

const fontStack = computed(() => font.value === "Legato" ? "var(--wl-font, sans-serif)" : font.value + ", sans-serif");
</script>

<template>
  <main :class="{ capture: mode, guides: showGuide }" :style="{ '--zoom': scale / 100, '--offset': offset + 'px' }">
    <header v-if="!mode">
      <a href="./">← Все проверки</a>
      <h1>Вертикальный центр</h1>
      <p>
        Линия показывает середину контрола.
        Сравните прописные, строчные и буквы с выносными элементами. В полях можно ввести свой текст.
      </p>
      <p>
        Проверьте подписи «Привет», «Сохранить», «Копировать» и поле с паролем.
        Поменяйте интервал и смещение сетки, чтобы увидеть округление на границе пикселей.
      </p>
      <div class="settings">
        <label>Подпись<input v-model="custom" list="words" /></label>
        <datalist id="words">
          <option v-for="w in labels" :key="w">{{ w }}</option>
        </datalist>
        <label>Найти компонент<input v-model="search" type="search" /></label>
        <label>
          Размер
          <select v-model="size">
            <option v-for="s in available" :key="s">{{ s }}</option>
          </select>
        </label>
        <label>
          Плотность
          <select v-model="density">
            <option>default</option>
            <option>compact</option>
          </select>
        </label>
        <label>
          Шрифт
          <select v-model="font">
            <option value="Legato">Из темы</option>
            <option>Arial</option>
            <option>Segoe UI</option>
          </select>
        </label>
        <label>
          Интервал
          <select v-model="leading">
            <option v-for="v in ['1.2', '1.45', '1.5', '1.8']" :key="v" :value="v">{{ v }}</option>
          </select>
        </label>
        <label>
          Смещение сетки
          <select v-model.number="offset">
            <option v-for="n in [0, 0.25, 0.5, 0.75]" :key="n" :value="n">{{ n }} px</option>
          </select>
        </label>
        <label>
          Масштаб
          <select v-model.number="scale">
            <option>100</option>
            <option>125</option>
            <option>150</option>
            <option>200</option>
          </select>
        </label>
        <label><input v-model="showGuide" type="checkbox" /> Оси</label>
        <label>
          Тема
          <select v-model="theme" @change="changeTheme">
            <option v-for="t in ['legato', 'legato-dark', 'white', 'graphite']" :key="t">{{ t }}</option>
          </select>
        </label>
        <a v-if="hasReference" :href="comparisonUrl">{{ before ? 'Вернуться к текущим стилям' : 'До правок' }}</a>
        <span v-else>Для сравнения сохраните исходные стили командой <code>pnpm qa:baseline</code>.</span>
      </div>
    </header>
    <p v-if="before" class="hint">Показаны сохранённые стили на текущей разметке.</p>
    <p v-if="!mode && visible.length === 0">Ничего не нашлось. Измените запрос.</p>
    <section class="grid" :style="{ fontFamily: fontStack, lineHeight: leading }">
      <template v-for="sampleSpec in visible" :key="sampleSpec[0] + sampleSpec[1]">
        <article
          v-for="sampleLabel in variants"
          :key="sampleLabel"
          :data-kind="sampleSpec[0] + ' · ' + sampleSpec[1]"
          :data-frame="sampleSpec[2]"
          :data-ink="sampleSpec[3] || sampleSpec[2]"
          :data-word="sampleLabel"
        >
          <h3 v-if="!mode">{{ sampleSpec[0] }} <small>{{ sampleSpec[1] }}</small></h3>
          <div class="sample"><Sample :spec="sampleSpec" :word="sampleLabel" /></div>
        </article>
      </template>
    </section>
  </main>
</template>

<style>
body {
  margin: 0;
  color: var(--wl-text);
  background: var(--wl-bg);
  font: 16px/1.45 var(--wl-font);
}

main {
  max-width: 1420px;
  margin: auto;
  padding: 24px;
}

h1 {
  font-size: 2.25rem;
  line-height: 1.12;
  letter-spacing: -.03em;
  margin: 18px 0;
}

a {
  color: var(--wl-text-accent);
  text-underline-offset: 3px;
}

.settings {
  display: flex;
  gap: 14px;
  align-items: center;
  flex-wrap: wrap;
  margin: 22px 0;
}

.settings label {
  font-size: 13px;
}

.settings input,
.settings select {
  color: inherit;
  background: var(--wl-bg);
  border-radius: 6px;
  border: 1px solid var(--wl-border-2);
  padding: 7px;
  font: inherit;
}

.settings input:not([type="checkbox"]),
.settings select {
  display: block;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 312px), 1fr));
  gap: 14px;
}

article {
  min-width: 0;
  display: grid;
  gap: 14px;
  padding: 16px;
  border: 1px solid var(--wl-border);
  border-radius: 12px;
}

article h3 {
  font-size: 13px;
  display: flex;
  justify-content: space-between;
  gap: 8px;
  margin: 0;
  align-self: start;
}

article small {
  color: var(--wl-text-2);
  font-size: 12px;
}

.sample {
  position: relative;
  display: flex;
  align-items: center;
  min-width: 0;
  zoom: var(--zoom);
  justify-content: center;
  min-height: 56px;
}

.grid article {
  max-width: 100%;
  min-width: 0;
}

main:not(.capture) article {
  overflow: auto;
}

main:not(.capture) .sample {
  justify-content: safe center;
}

@media (max-width: 560px) {
  main:not(.capture) {
    padding: 14px;
  }

  article {
    padding: 10px;
  }

  h1 {
    font-size: 1.75rem;
  }

  .settings input {
    max-width: 100%;
  }
}

.guides .sample::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  top: 50%;
  height: 1px;
  background: #eb50548f;
  pointer-events: none;
  z-index: 4;
}

.sample {
  top: var(--offset);
}

.hint {
  color: var(--wl-text-accent);
  padding-block: 10px;
}

.capture {
  padding: 0;
  max-width: none;
}

.capture * {
  transition: none !important;
  animation: none !important;
  caret-color: transparent;
}

.capture .grid {
  grid-template-columns: repeat(4, 1fr);
  gap: 0;
}

.capture article {
  padding: 4px 10px;
  border: none;
  min-height: 58px;
  border-radius: 0;
}

.capture .sample {
  min-height: 50px;
}
</style>
