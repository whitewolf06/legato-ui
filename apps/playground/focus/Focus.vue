<script setup lang="ts">
import {
  WlAutocomplete, WlButton, WlButtonGroup, WlCalendar, WlCheckbox, WlCheckboxGroup,
  WlColorPicker, WlCopyButton, WlDatePicker, WlDateTimePicker, WlFieldGroup, WlFilePicker,
  WlFileUpload, WlIconButton, WlInput, WlInputOtp, WlLink, wlManifest, WlMenu, WlMultiSelect,
  WlNavItem, WlNumberInput, WlPasswordInput, WlRadio, WlRadioGroup, WlSegmented, WlSelect,
  WlSlider, WlSplitter, WlSwitch, WlTagsInput, WlTextarea, WlTimePicker, WlTreeSelect
} from "legato-ui";
import { computed, defineComponent, h, reactive, ref, watchEffect } from "vue";

const options = {
  theme: { legato: "Legato", "legato-dark": "Legato Dark", white: "Classic", graphite: "Classic Dark" },
  layout: { clip: "Вплотную", free: "Свободно", scroll: "С прокруткой" },
  state: { normal: "Обычное", invalid: "Ошибка", disabled: "Отключено" },
  size: { sm: "Маленький", md: "Средний", lg: "Большой" },
  density: { default: "Обычная", compact: "Компактная" },
  font: { theme: "Из темы", Arial: "Arial", "Segoe UI": "Segoe UI" },
  leading: { 1.45: "1,45", 1.2: "1,2", 1.5: "1,5", 1.8: "1,8" }
};
const labels = {
  theme: "Тема", layout: "Контейнер", state: "Состояние", size: "Размер",
  density: "Плотность", font: "Шрифт", leading: "Интервал"
};

// Object keys from the URL and native selects are strings, including numeric line heights.
type Setting = keyof typeof options;
type SettingValue<K extends Setting> = `${Extract<keyof typeof options[K], string | number>}`;
const url = new URL(location.href);

function initial<K extends Setting>(key: K, fallback: SettingValue<K>): SettingValue<K> {
  const value = url.searchParams.get(key);
  return value && Object.prototype.hasOwnProperty.call(options[key], value) ? value as SettingValue<K> : fallback;
}

const settings = reactive({
  theme: initial("theme", "legato"), layout: initial("layout", "clip"),
  state: initial("state", "normal"), size: initial("size", "md"), density: initial("density", "default"),
  font: initial("font", "theme"), leading: initial("leading", "1.45")
});
watchEffect(() => {
  document.documentElement.dataset.wlTheme = settings.theme;
  document.body.style.fontFamily = settings.font === "theme" ? "" : settings.font;
  document.body.style.lineHeight = settings.leading;
  document.documentElement.style.colorScheme = ["graphite", "legato-dark"].includes(settings.theme) ? "dark" : "light";
  for (const [name, value] of Object.entries(settings)) url.searchParams.set(name, value);
  history.replaceState(null, "", url);
});

const current = ref("");

function backToSettings() {
  document.querySelector<HTMLSelectElement>('.tools select[name="theme"]')?.focus();
  window.scrollTo({ top: 0 });
}

const disabled = computed(() => settings.state === "disabled");
const flags = computed(() => ({ disabled: disabled.value, invalid: settings.state === "invalid" }));
const dimensions = computed(() => ({ size: settings.size, density: settings.density }));
const control = computed(() => ({ ...dimensions.value, ...flags.value }));
const small = computed(() => settings.size === "sm" ? "sm" as const : "md" as const);
const toggle = computed(() => ({ ...control.value, size: small.value }));
const inputCount = wlManifest.filter((item) => item.category === "inputs").length;

const Sample = defineComponent({
  props: { name: { type: String, required: true }, label: String, natural: Boolean },
  setup(props, { slots }) {
    return () => h("article", {
      class: ["sample", { "is-current": current.value === props.name }],
      onFocusin: () => { current.value = props.name; }
    }, [
      h("div", { class: "caption" }, [h("strong", props.name), h("small", props.label)]),
      h("div", { class: "viewport", "data-case": props.name }, [
        h("div", { class: ["strip", { natural: props.natural }] }, slots.default?.())
      ])
    ]);
  }
});

const cities = ["Москва", "Пермь", "Казань", "Самара"];
const places = [{ key: "ru", label: "Россия", children: cities.map((label) => ({ label, key: label })) }];
const fields = reactive({
  text: "Алексей", password: "", quantity: 12, otp: "12", note: "", tags: ["Книга"],
  city: "Москва", cities: ["Пермь"], suggestion: "", folder: "Казань",
  check: true, radio: "", enabled: true, value: 42, color: "#b9bdc6",
  date: "2026-08-12", time: "10:30", dateTime: "2026-08-12T10:30", calendar: "2026-08-12", month: "2026-08",
  period: "Утро", days: ["Пн"], view: "day" as "day" | "week", domain: "legato-ui.ru", people: ["Казань"],
  first: "", last: "", action: "День"
});
const selectedRange = ref<[string, string | null] | null>(["2026-08-10", "2026-08-21"]);
const suggestions = ref(cities);

function search({ query }: { query: string }) {
  suggestions.value = cities.filter((item) => item.toLowerCase().includes(query.toLowerCase()));
}

const actions = ["День", "Неделя", "Месяц"];
</script>

<template>
  <main class="lab" :data-layout="settings.layout" :data-state="settings.state">
    <p class="brand"><a href="/qa/">← Все проверки</a></p>
    <h1>Проверка фокуса</h1>
    <p class="intro">
      Пройдите по полям клавишей Tab, затем вернитесь с Shift + Tab.
      Кликните в те же поля и сравните рамку по краям. В режиме «Вплотную» у контейнера нет отступов.
    </p>
    <div class="tools" @focusin="current = ''">
      <label v-for="(choices, key) in options" :key="key" class="setting">
        {{ labels[key] }}
        <select v-model="settings[key]" :name="key">
          <option v-for="(title, value) in choices" :key="value" :value="value">{{ title }}</option>
        </select>
      </label>
    </div>
    <div class="status">
      <span>В фокусе <strong class="current">{{ current || "—" }}</strong></span>
      <span>{{ inputCount }} компонента ввода · Размеры и состояния зависят от компонента</span>
    </div>
    <h2>Ввод и редактирование</h2>
    <section class="grid">
      <Sample name="WlInput" label="Имя">
        <WlInput
          v-model="fields.text"
          clearable
          v-bind="control"
          aria-label="Имя"
        />
      </Sample>
      <Sample name="WlPasswordInput" label="Пароль">
        <WlPasswordInput
          v-model="fields.password"
          v-bind="control"
          aria-label="Пароль"
          placeholder="Введите пароль"
        />
      </Sample>
      <Sample name="WlNumberInput" label="Количество">
        <WlNumberInput v-model="fields.quantity" v-bind="control" aria-label="Количество" />
      </Sample>
      <Sample name="WlInputOtp" label="Код">
        <WlInputOtp
          v-model="fields.otp"
          v-bind="flags"
          :length="4"
          aria-label="Код"
        />
      </Sample>
      <Sample name="WlTagsInput" label="Метки">
        <WlTagsInput
          v-model="fields.tags"
          v-bind="control"
          aria-label="Метки"
          placeholder="Добавьте метку"
        />
      </Sample>
      <Sample name="WlTextarea" label="Заметка">
        <WlTextarea
          v-model="fields.note"
          v-bind="control"
          :rows="2"
          aria-label="Заметка"
          placeholder="Что проверить?"
        />
      </Sample>
    </section>
    <h2>Списки и выбор значений</h2>
    <section class="grid">
      <Sample name="WlSelect" label="Город">
        <WlSelect
          v-model="fields.city"
          clearable
          :options="cities"
          v-bind="control"
          aria-label="Город"
        />
      </Sample>
      <Sample name="WlMultiSelect" label="Города">
        <WlMultiSelect
          v-model="fields.cities"
          :options="cities"
          v-bind="control"
          filter
          aria-label="Города"
        />
      </Sample>
      <Sample name="WlAutocomplete" label="Поиск">
        <WlAutocomplete
          v-model="fields.suggestion"
          clearable
          :suggestions="suggestions"
          v-bind="control"
          dropdown
          :min-length="0"
          placeholder="Начните вводить город"
          aria-label="Поиск"
          @complete="search"
        />
      </Sample>
      <Sample name="WlTreeSelect" label="Регион">
        <WlTreeSelect
          v-model="fields.folder"
          :nodes="places"
          v-bind="flags"
          aria-label="Регион"
        />
      </Sample>
      <Sample name="WlSlider" label="Громкость">
        <WlSlider v-model="fields.value" v-bind="control" aria-label="Громкость" />
      </Sample>
      <Sample name="WlColorPicker" label="Цвет">
        <WlColorPicker
          v-model="fields.color"
          v-bind="flags"
          :size="small"
          input-label="Цвет"
        />
      </Sample>
      <Sample name="WlCheckbox" natural>
        <WlCheckbox v-model="fields.check" v-bind="toggle">Запомнить выбор</WlCheckbox>
      </Sample>
      <Sample name="WlRadio" natural>
        <WlRadio v-model="fields.radio" value="pickup" v-bind="toggle">Самовывоз</WlRadio>
      </Sample>
      <Sample name="WlSwitch" natural>
        <WlSwitch v-model="fields.enabled" v-bind="toggle">Уведомления</WlSwitch>
      </Sample>
      <Sample name="WlRadioGroup">
        <WlRadioGroup
          v-model="fields.period"
          :options="['Утро','День','Вечер']"
          v-bind="control"
          legend="Время доставки"
          orientation="horizontal"
        />
      </Sample>
      <Sample name="WlCheckboxGroup">
        <WlCheckboxGroup
          v-model="fields.days"
          :options="['Пн','Вт','Ср']"
          v-bind="control"
          legend="Дни недели"
          orientation="horizontal"
        />
      </Sample>
    </section>
    <h2>Дата, время и файлы</h2>
    <section class="grid">
      <Sample name="WlDatePicker" label="Дата">
        <WlDatePicker v-model="fields.date" v-bind="control" aria-label="Дата" />
      </Sample>
      <Sample name="WlTimePicker" label="Время">
        <WlTimePicker v-model="fields.time" v-bind="control" aria-label="Время" />
      </Sample>
      <Sample name="WlDateTimePicker" label="Встреча">
        <WlDateTimePicker v-model="fields.dateTime" v-bind="control" aria-label="Встреча" />
      </Sample>
      <Sample name="WlCalendar">
        <WlCalendar v-model="fields.calendar" v-model:month="fields.month" :disabled="disabled" />
      </Sample>
      <Sample name="WlFilePicker" natural>
        <WlFilePicker :disabled="disabled" v-bind="dimensions" />
      </Sample>
      <Sample name="WlFileUpload">
        <WlFileUpload :disabled="disabled" />
      </Sample>
    </section>
    <h2>Для сравнения · кнопки и навигация</h2>
    <p class="intro">
      У отдельных кнопок и ссылок сохранён внешний контур.
      Переключите контейнер со свободного на тесный, чтобы увидеть разницу с полями.
    </p>
    <section class="grid">
      <Sample name="WlButton" natural>
        <WlButton v-bind="dimensions" :disabled="disabled">Сохранить</WlButton>
      </Sample>
      <Sample name="WlIconButton" natural>
        <WlIconButton
          :size="small"
          icon="bell"
          aria-label="Уведомления"
          :disabled="disabled"
        />
      </Sample>
      <Sample name="WlCopyButton" natural>
        <WlCopyButton text="Legato UI" :size="settings.size" :disabled="disabled">Копировать</WlCopyButton>
      </Sample>
      <Sample name="WlLink" natural>
        <WlLink href="#groups" :disabled="disabled">К группам полей</WlLink>
      </Sample>
      <Sample name="WlNavItem">
        <WlNavItem v-bind="dimensions" :disabled="disabled">Профиль</WlNavItem>
      </Sample>
      <Sample name="WlSegmented">
        <WlSegmented
          v-model="fields.view"
          v-bind="dimensions"
          :disabled="disabled"
          :options="[{ label: 'День', value: 'day' }, { label: 'Неделя', value: 'week' }]"
          aria-label="Вид календаря"
          block
        />
      </Sample>
      <Sample name="WlButtonGroup" natural>
        <WlButtonGroup v-bind="dimensions" aria-label="Период">
          <WlButton
            v-for="action in actions"
            :key="action"
            :disabled="disabled"
            :variant="fields.action === action ? 'primary' : 'secondary'"
            @click="fields.action = action"
          >{{ action }}</WlButton>
        </WlButtonGroup>
      </Sample>
      <Sample name="WlMenu">
        <WlMenu :items="actions.map(label => ({ key: label, label, disabled }))" aria-label="Период" />
      </Sample>
    </section>
    <h2 id="groups">Соседние поля и составные элементы</h2>
    <section class="grid">
      <Sample name="WlFieldGroup" label="Адрес">
        <WlFieldGroup>
          <template #prefix>https://</template>
          <WlInput v-model="fields.domain" v-bind="control" aria-label="Адрес" />
          <WlButton :disabled="disabled" v-bind="dimensions">ОК</WlButton>
        </WlFieldGroup>
      </Sample>
      <Sample name="WlInputPair" label="Без промежутка">
        <div class="pair">
          <WlInput
            v-model="fields.first"
            v-bind="control"
            aria-label="Имя"
            placeholder="Имя"
          />
          <WlInput
            v-model="fields.last"
            v-bind="control"
            aria-label="Фамилия"
            placeholder="Фамилия"
          />
        </div>
      </Sample>
      <Sample name="WlAutocompleteMultiple" label="Несколько городов">
        <WlAutocomplete
          v-model="fields.people"
          multiple
          :suggestions="suggestions"
          v-bind="control"
          dropdown
          :min-length="0"
          aria-label="Несколько городов"
          @complete="search"
        />
      </Sample>
      <Sample name="WlDateRange" label="Начало и конец">
        <WlDatePicker
          v-model="selectedRange"
          selection-mode="range"
          v-bind="control"
          aria-label="Интервал"
        />
      </Sample>
      <Sample name="WlInputReadonly" label="Только чтение">
        <WlInput
          model-value="Можно выделить и скопировать"
          v-bind="control"
          readonly
          aria-label="Только чтение"
        />
      </Sample>
      <Sample name="WlSplitter" label="Размер панелей">
        <WlSplitter :disabled="disabled" label="Размер панелей">
          <template #first>Слева</template>
          <template #second>Справа</template>
        </WlSplitter>
      </Sample>
    </section>
    <footer class="end" @focusin="current = ''">
      <button type="button" @click="backToSettings">Вернуться к настройкам ↑</button>
      <span>Для обратной проверки нажимайте Shift + Tab.</span>
    </footer>
  </main>
</template>
