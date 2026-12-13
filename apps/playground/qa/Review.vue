<script setup lang="ts">
import {
  WlButton, WlCheckbox, WlIcon, WlInput, wlManifest, WlMeter, WlNavigationMenu,
  WlSegmented, WlSlider, type WlSliderZone, WlSwitch, WlTabs
} from "legato-ui";
import { fromPercent, toPercent } from "legato-ui/utils";
import { computed, nextTick, onUnmounted, ref, watch } from "vue";
import EventLog from "../src/design-system/recipes/EventLog.vue";
import HistoryChart from "../src/design-system/recipes/HistoryChart.vue";
import TableExample from "../src/documentation/components/showcase/WlTable.vue";
import { gaviaProjectInfo } from "../src/project/project-info";

interface Check {
  id: string;
  title: string;
  action: string;
  expected: string;
}
interface Section {
  id: string;
  group: string;
  title: string;
  api: string;
  intro: string;
  checks: Check[];
}
const check = (id: string, title: string, action: string, expected: string): Check => ({ id, title, action, expected });
const sections: Section[] = [
  {
    id: "meter", group: "Компоненты", title: "Шкала показаний", api: "WlMeter",
    intro: "Меняйте заполнение диска. Слева видны пороги нагрузки, справа та же величина в гигабайтах на шкале с градиентом.",
    checks: [
      check("thresholds", "Пороги 75 и 90", "Нажмите 74, 75 и 90 по очереди.",
        "С 75 % появляется «Мало места», с 90 % — «Почти заполнен». Цвет и подпись меняются вместе."),
      check("bounds", "Начало и конец шкалы", "Переведите ползунок сначала на 0, затем на 100.",
        "На нуле дуги нет. На максимуме обе шкалы заполнены до конца, справа показано 200 ГБ."),
      check("missing", "Пропущенное измерение", "Включите «Данные устарели», затем «Нет показаний».",
        "Время замера дополняет показание. Когда данных нет, обе шкалы показывают «Нет данных» без дуги и ложного нуля."),
      check("ticks", "Деления и градиент", "Верните показания, измените значение и выключите деления.",
        "Деления исчезают на обеих шкалах. Справа остаётся плавный переход цвета. Подписи помещаются в контейнер.")
    ]
  },
  {
    id: "slider", group: "Компоненты", title: "Зоны ползунка", api: "WlSlider",
    intro: "У верхнего ползунка одно значение, у нижнего — диапазон. Название зоны зависит от положения каждой ручки.",
    checks: [
      check("edges", "Границы интервалов", "Поставьте 24 и нажмите →. Повторите с 74. Нажмите End.",
        "На 25 активна «Норма», на 75 и 100 — «Высокая». В легенде видно, как меняется активная зона."),
      check("range", "Две ручки", "Перемещайте нижние ручки клавишами ← и →. Между ручками переходите по Tab.",
        "В легенде видно, в какие зоны попали ручки. Начало диапазона не выходит за конец, значения под шкалой синхронны."),
      check("gap", "Участок без зоны", "Включите «Оставить промежуток» и поставьте 50.",
        "На участке от 40 до 60 нет цветной полосы. Значение выбрать можно, подпись зоны у верхнего ползунка не выделяется.")
    ]
  },
  {
    id: "percent", group: "Компоненты", title: "Проценты и значения", api: "fromPercent",
    intro: "Переведите положение на шкале в температуру от −40 до 120 °C. Ниже видно, какой процент вернёт обратное преобразование.",
    checks: [
      check("reverse", "Проверка в обе стороны", "Выберите 0, 25, 50 и 100 %.",
        "Получится −40, 0, 40 и 120 °C. Обратное преобразование вернёт исходный процент."),
      check("limits", "За пределами шкалы", "Нажмите −10 %, затем 110 %.",
        "Значение останется в диапазоне от −40 до 120 °C. Обратно получится 0 или 100 %."),
      check("fraction", "Дробное значение и ошибка", "Выберите 37 %, затем включите «Перепутать границы».",
        "Сначала получится 19,2 °C без округления до целого. При неверных границах функция вернёт нижний аргумент 120.")
    ]
  },
  {
    id: "table", group: "Компоненты", title: "Узкая таблица", api: "WlTable",
    intro: "Переключите «Узкую панель» прямо в примере. При ширине панели до 480 пикселей поля идут друг под другом с подписями.",
    checks: [
      check("stack", "Ширина панели", "На широком экране сузьте таблицу, затем верните полную ширину.",
        "В узкой панели над каждым значением есть подпись. Колонки снова выстраиваются в ряд, когда места достаточно."),
      check("sort", "Сортировка и выбор", "Отметьте «План выпуска». В узкой панели нажмите «Часы» и выберите все строки.",
        "Сначала сверху будет «Обзор» с тремя часами. Отметка останется у «Плана выпуска». Общий флажок выберет обе строки."),
      check("cells", "Действия в ячейках", "Нажмите название материала. Откройте пустой список и восстановите его. Включите загрузку и отмените.",
        "Название появится под таблицей. Кнопки в пустом состоянии и при загрузке доступны с клавиатуры, дубликатов нет.")
    ]
  },
  {
    id: "indicators", group: "Компоненты", title: "Активный пункт", api: "WlTabs · WlSegmented · WlNavigationMenu",
    intro: "Вкладки, переключатель и меню показывают один раздел. Выберите пункт в любом из трёх компонентов.",
    checks: [
      check("sync", "Связанный выбор", "Переключайтесь между пунктами разной ширины. Попробуйте несколько быстрых нажатий.",
        "Линия под вкладкой и подложки останавливаются точно под выбранным пунктом. Предыдущий пункт не остаётся выделенным."),
      check("keyboard", "Фокус и выбор", "У вкладок и переключателя нажимайте ← и →. В меню переходите по Tab и выберите ссылку клавишей Enter.",
        "Стрелки меняют выбор. В меню Tab меняет только фокус, а Enter обновляет все три компонента."),
      check("measure", "Смена ширины", "Выберите средний пункт, включите «Длинная подпись», затем измените ширину окна.",
        "Индикатор сразу подстраивается под новую ширину. Подпись видна, подложка не заходит на соседей."),
      check("motion", "Без анимации", "Выключите «Анимацию» и выберите другой пункт.",
        "Выделение меняется сразу. При системном сокращении движения переходы отключены даже с включённой анимацией.")
    ]
  },
  {
    id: "icons", group: "Компоненты", title: "Пять новых иконок", api: "WlIcon",
    intro: "Сравните контуры в трёх размерах. Под каждым значком указано его имя для использования в коде.",
    checks: [
      check("shape", "Читаемость контура", "Сравните пять иконок в размерах 16, 24 и 36 пикселей.",
        "Видны процессор, видеокарта, память, накопитель и терминал. Края не обрезаны, мелкие детали различимы."),
      check("ink", "Цвет и доступное имя", "Включите акцентный цвет. Включите и выключите «Имена для скринридера».",
        "Все контуры наследуют цвет. С именами каждая иконка имеет роль изображения и подпись, без имён декоративные SVG скрыты от скринридера.")
    ]
  },
  {
    id: "history", group: "Рецепты", title: "История показаний", api: "HistoryChart",
    intro: "На графике две серии с независимыми пропусками. Сравните показания в подсказке с данными таблицы.",
    checks: [
      check("gaps", "Разрывы линий", "Наведите указатель или нажмите на график в 11:00 и 14:00.",
        "В 11:00 нет данных о процессоре, память — 58 %. В 14:00 процессор — 87 %, данных о памяти нет. Линии не соединяются через пропуск."),
      check("position", "Выбор с клавиатуры", "Перейдите на ползунок. Нажимайте Home, → и End.",
        "Курсор меняет время с шагом в час. Подсказка остаётся в панели даже в 08:00 и 16:00."),
      check("alternative", "Таблица показаний", "Раскройте «Показания по часам» и проверьте полдень.",
        "В таблице девять строк. В 12:00 процессор загружен на 36 %, память — на 62 %. Пропуски подписаны.")
    ]
  },
  {
    id: "log", group: "Рецепты", title: "Журнал событий", api: "EventLog",
    intro: "В журнале 10 000 событий. Короткие записи прокручиваются, а при переносе длинных сообщений список делится на страницы.",
    checks: [
      check("scroll", "Большой список", "Прокрутите журнал вниз и обратно. Попробуйте перетащить ползунок прокрутки.",
        "В начале запись № 10000. Строки идут по порядку, не перекрываются и не оставляют пустых мест."),
      check("filter", "Поиск и уровень", "Выберите «Ошибка». В поиске введите #9998.",
        "Сначала останется 2 000 ошибок, затем одна запись № 9998 о неудачной выгрузке."),
      check("empty", "Пустая выдача", "Введите #00000. Нажмите «Сбросить фильтры».",
        "Пустое состояние объясняет, почему списка нет. Сброс возвращает все 10 000 событий и начало журнала."),
      check("pages", "Перенос и страницы", "Прокрутите журнал, запомните верхний номер и включите перенос. Перейдите на другую страницу и выключите перенос.",
        "Запомненная запись есть на открытой странице. Полный текст читается. После возврата видна первая строка выбранной страницы.")
    ]
  },
  {
    id: "layout", group: "Регрессия", title: "Фокус и типографика", api: "Отдельные стенды",
    intro: "Откройте каждый стенд в соседней вкладке. Выбранная тема передаётся в ссылке. Результаты отметьте здесь.",
    checks: [
      check("focus", "Один видимый фокус", "На стенде фокуса выберите «Вплотную». Пройдите поля по Tab, откройте выбор со строкой поиска и нажмите Escape.",
        "Рамка полностью видна внутри поля и не дублируется. После закрытия списка фокус возвращается к контролу."),
      check("text", "Вертикальный центр", "Включите направляющие в сетке, введите «Щука у ёлки» и «128,50». Сравните sm, md и lg, затем компактную плотность.",
        "Текст и иконки выглядят центрированными, нижние выносные элементы не обрезаны. При смене размера надпись не скачет."),
      check("catalog", "Каталог компонентов", "В каталоге отфильтруйте WlMeter, затем найдите WlTable. Пролистайте остальные примеры.",
        "Поиск открывает нужные демо. Все карточки загружаются, элементы управления находятся внутри своих областей.")
    ]
  },
  {
    id: "themes", group: "Регрессия", title: "Темы и экраны", api: "Финальный просмотр",
    intro: "Проверьте светлые и тёмные темы на широком экране и телефоне. При смене темы отметки и заметки сохраняются.",
    checks: [
      check("legato", "Legato и Legato Dark", "Смените обе темы. Сравните текст, контуры, статусы и выделение пунктов на стенде.",
        "Подписи читаются на обоих фонах, фокус и активное состояние различимы."),
      check("classic", "Classic и Classic Dark", "Повторите проверку с классическими темами и перейдите в «Шкалу показаний».",
        "Цвета шкалы, кнопки и текст соответствуют теме. Шрифты и подписи помещаются в элементы."),
      check("narrow", "Ширина 360–390 пикселей", "На телефоне или в режиме эмуляции проверьте таблицу, график и журнал. Поверните экран.",
        "Нет боковой прокрутки всей страницы. Можно сменить раздел, прочитать подсказку и оставить заметку."),
      check("report", "Сохранение и выгрузка", "Оставьте заметку, обновите страницу и скачайте JSON. После последней отметки выгрузите итоговый файл ещё раз.",
        "Отметки и заметки остались на месте. В отчёте есть разделы, результаты, темы и время проверки.")
    ]
  }
];

const themes = [
  { id: "legato", name: "Legato" }, { id: "legato-dark", name: "Legato Dark" },
  { id: "white", name: "Classic" }, { id: "graphite", name: "Classic Dark" }
];
const verdicts = [
  { id: "pass", name: "Пройдено", icon: "check-circle" },
  { id: "issue", name: "Проблема", icon: "exclamation-circle" },
  { id: "later", name: "Позже", icon: "clock" }
] as const;
type Verdict = (typeof verdicts)[number]["id"];
interface Answer {
  verdict?: Verdict;
  note: string;
  theme?: string;
  screen?: string;
  updated?: string;
}
const { version } = gaviaProjectInfo;
document.title = `Приёмка ${version} · Legato UI`;
const key = `legato-ui:review:${version}:v1`;
const saved = ref(true);
function restore(): { answers?: Record<string, Answer>; theme?: string; section?: string } {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || "{}");
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    saved.value = false;
    return {};
  }
}
const previous = restore();
const all = sections.flatMap((part) => part.checks);
const answers = ref<Record<string, Answer>>(Object.fromEntries(all.map(({ id }) => {
  const item = previous.answers?.[id];
  return [id, item && typeof item.note === "string" ? item : { note: "" }];
})));
const requestedTheme = new URLSearchParams(location.search).get("theme") || previous.theme;
const theme = ref(themes.find((option) => option.id === requestedTheme)?.id || "legato");
const locate = (id?: string) => Math.max(0, sections.findIndex((part) => part.id === id));
const index = ref(locate(location.hash.slice(1) || previous.section));
const section = computed(() => sections[index.value]!);
const heading = ref<HTMLHeadingElement | null>(null);
const groups = [...new Set(sections.map((item) => item.group))];
const number = (n: number) => String(n + 1).padStart(2, "0");
const count = (checks: Check[], status?: Verdict) => checks.filter(({ id }) =>
  status ? answers.value[id]?.verdict === status : answers.value[id]?.verdict
).length;
const progress = computed(() => count(all));
const summary = computed(() => Object.fromEntries(verdicts.map(({ id }) => [id, count(all, id)])));
const size = () => window.innerWidth + " × " + window.innerHeight;
const screen = ref(size());
const resize = () => {
  screen.value = size();
};
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const reduced = ref(motion.matches);
const updateMotion = () => {
  reduced.value = motion.matches;
};
const goTo = (event: Event) => {
  location.hash = (event.target as HTMLSelectElement).value;
};
const openHash = () => {
  index.value = locate(location.hash.slice(1));
};
window.addEventListener("hashchange", openHash);
window.addEventListener("resize", resize);
motion.addEventListener("change", updateMotion);
onUnmounted(() => {
  window.removeEventListener("hashchange", openHash);
  window.removeEventListener("resize", resize);
  motion.removeEventListener("change", updateMotion);
});
watch(theme, (value) => {
  const root = document.documentElement;
  root.dataset.wlTheme = value;
  root.style.colorScheme = ["graphite", "legato-dark"].includes(value) ? "dark" : "light";
  const url = new URL(location.href);
  url.searchParams.set("theme", value);
  history.replaceState(history.state, "", url);
}, { immediate: true });
watch([answers, theme, index], () => {
  try {
    localStorage.setItem(key, JSON.stringify({ answers: answers.value, theme: theme.value, section: section.value.id }));
    saved.value = true;
  } catch {
    saved.value = false;
  }
}, { deep: true, flush: "post" });
function edit(id: string, patch: Partial<Answer>): void {
  const entry = answers.value[id]!;
  Object.assign(entry, patch, { updated: new Date().toISOString() });
  if ("verdict" in patch) Object.assign(entry, { theme: theme.value, screen: screen.value });
}
function mark(id: string, verdict: Verdict): void {
  edit(id, { verdict: answers.value[id]?.verdict === verdict ? undefined : verdict });
}
function clear(): void {
  if (!window.confirm(`Удалить все отметки и заметки проверки ${version} из этого браузера?`)) return;
  answers.value = Object.fromEntries(all.map(({ id }) => [id, { note: "" }]));
}
function download(): void {
  const report = {
    version, exportedAt: new Date().toISOString(), browser: navigator.userAgent,
    theme: theme.value, screen: screen.value, reducedMotion: reduced.value,
    summary: { total: all.length, unmarked: all.length - progress.value, ...summary.value },
    sections: sections.map((part) => ({
      ...part,
      checks: part.checks.map((item) => ({
        ...item, ...answers.value[item.id], verdict: answers.value[item.id]?.verdict || "unmarked"
      }))
    }))
  };
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([JSON.stringify(report, null, 2)], { type: "application/json" }));
  link.download = `legato-ui-${version}-` + report.exportedAt.slice(0, 19).replace(/:/g, "-") + ".json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

function defaults() {
  return {
    usage: 75, stale: false, missing: false, ticks: true, level: 24, gap: false,
    range: [15, 85] as [number, number], percent: 25, reversed: false,
    active: "home", animated: true, long: false, iconSize: "24", accent: true, named: false, sample: "Щука у ёлки", sampleSaved: ""
  };
}
const demo = ref(defaults());
const revision = ref(0);
function resetDemo(): void {
  demo.value = defaults();
  revision.value++;
}
watch(index, async () => {
  resetDemo();
  await nextTick();
  window.scrollTo(0, 0);
  heading.value?.focus({ preventScroll: true });
});
const thresholds = [
  { from: 75, label: "Мало места", tone: "warning" }, { from: 90, label: "Почти заполнен", tone: "danger" }
] as const;
const zones = computed<WlSliderZone[]>(() => [
  { start: 0, end: 25, label: "Низкая", tone: "info" },
  { start: 25, end: demo.value.gap ? 40 : 75, label: "Норма", tone: "success" },
  { start: demo.value.gap ? 60 : 75, end: 100, label: "Высокая", tone: "warning" }
]);
const min = computed(() => demo.value.reversed ? 120 : -40);
const max = computed(() => demo.value.reversed ? -40 : 120);
const temperature = computed(() => fromPercent(demo.value.percent, min.value, max.value));
const fmt = new Intl.NumberFormat("ru", { maximumFractionDigits: 3 });
const tabs = computed(() => [
  { key: "home", label: "Обзор" },
  { key: "events", label: demo.value.long ? "Журнал событий" : "События" },
  { key: "net", label: "Сеть" }
]);
const segments = computed(() => tabs.value.map(({ key, label }) => ({ value: key, label })));
const links = computed(() => tabs.value.map((tab) => ({ ...tab, href: "#demo-" + tab.key, active: demo.value.active === tab.key })));
function navigate(event: MouseEvent): void {
  const href = (event.currentTarget as HTMLAnchorElement).getAttribute("href");
  const active = links.value.find((link) => link.href === href);
  if (active) {
    event.preventDefault();
    demo.value.active = active.key;
  }
}
const icons = [
  { key: "cpu", title: "Процессор" }, { key: "gpu", title: "Видеокарта" }, { key: "memory", title: "Память" },
  { key: "drive", title: "Накопитель" }, { key: "terminal", title: "Терминал" }
] as const;
const tools = [
  { url: "/focus/", title: "Фокус полей", detail: "Границы, состояния и клавиатура" },
  { url: "/qa/type.html", title: "Вертикальный центр", detail: "Направляющие, размеры и плотность" },
  { url: "/qa/catalog.html", title: "Каталог", detail: "Компоненты с примерами · " + wlManifest.length }
];
</script>

<template>
  <header class="review-bar">
    <div class="review-width review-tools">
      <div class="review-brand">Legato <span>UI</span> <strong>Приёмка {{ version }}</strong></div>
      <nav class="review-shortcuts" aria-label="Стенды для проверки">
        <a
          v-for="tool in tools"
          :key="tool.url"
          class="review-link"
          :href="tool.url + '?theme=' + theme"
        >
          {{ tool.title }}
          <span v-if="tool.url.endsWith('catalog.html')">{{ wlManifest.length }}</span>
        </a>
      </nav>
      <div class="review-controls">
        <label class="review-picker">
          <span>Тема</span>
          <select v-model="theme" aria-label="Тема">
            <option v-for="item in themes" :key="item.id" :value="item.id">{{ item.name }}</option>
          </select>
        </label>
        <WlButton size="sm" variant="primary" @click="download">
          <template #icon><WlIcon name="download" :size="15" /></template>
          Скачать JSON
        </WlButton>
      </div>
    </div>
  </header>
  <div class="review-width review-layout">
    <aside class="review-side">
      <div class="review-spread">
        <strong>Отмечено</strong>
        <strong aria-live="polite">{{ progress }} из {{ all.length }}</strong>
      </div>
      <progress aria-label="Отмечено проверок" :value="progress" :max="all.length"></progress>
      <div class="review-summary">
        <span v-for="item in verdicts" :key="item.id" :data-verdict="item.id">{{ item.name }} {{ summary[item.id] }}</span>
      </div>
      <nav aria-label="Разделы проверки" class="review-nav">
        <template v-for="group in groups" :key="group">
          <h2>{{ group }}</h2>
          <a
            v-for="part in sections.filter(s => s.group === group)"
            :key="part.id"
            :href="'#' + part.id"
            :aria-current="part.id === section.id ? 'page' : undefined"
          >
            <span>{{ number(sections.indexOf(part)) }}</span>
            <span>{{ part.title }}</span>
            <WlIcon
              v-if="count(part.checks, 'issue')"
              name="exclamation-circle"
              :size="15"
              title="Есть проблема"
            />
            <small>{{ count(part.checks) }}/{{ part.checks.length }}</small>
          </a>
        </template>
      </nav>
      <select
        class="review-mobile-nav"
        aria-label="Раздел проверки"
        :value="section.id"
        @change="goTo"
      >
        <option v-for="(part, i) in sections" :key="part.id" :value="part.id">
          {{ number(i) }} · {{ part.title }} ({{ count(part.checks) }}/{{ part.checks.length }})
        </option>
      </select>
      <p v-if="!saved" role="alert">Браузер не сохраняет отметки. Скачайте JSON до закрытия страницы.</p>
      <p v-else class="review-local">Отметки и заметки хранятся в этом браузере. JSON сохраняется на устройство.</p>
    </aside>
    <main class="review-main">
      <div class="review-spread">
        <span class="review-api">{{ number(index) }} / {{ sections.length }} · {{ section.api }}</span>
        <button class="review-link" type="button" @click="resetDemo"><WlIcon name="refresh" :size="14" /> Сбросить пример</button>
      </div>
      <h1 ref="heading" tabindex="-1">{{ section.title }}</h1>
      <p class="review-intro">{{ section.intro }}</p>
      <div :key="revision" class="review-demo" :data-example="section.id">
        <template v-if="section.id === 'meter'">
          <div class="review-meters">
            <WlMeter
              label="Занято на диске"
              unit="%"
              :value="demo.missing ? null : demo.usage"
              :thresholds="thresholds"
              :status="demo.stale && !demo.missing ? 'Замер час назад' : undefined"
              :ticks="demo.ticks ? 10 : 0"
              empty-text="Нет данных"
            />
            <WlMeter
              label="Из 200 ГБ"
              unit="ГБ"
              :value="demo.missing ? null : demo.usage * 2"
              :max="200"
              :ticks="demo.ticks ? 10 : 0"
              :gradient="['var(--wl-success)', 'var(--wl-text-accent)']"
              empty-text="Нет данных"
            />
          </div>
          <div class="review-spread">
            <strong>Заполнение диска</strong>
            <output aria-label="Заполнение диска">{{ demo.missing ? "Нет данных" : demo.usage + " %" }}</output>
          </div>
          <WlSlider v-model="demo.usage" aria-label="Заполнение диска" :disabled="demo.missing" />
          <div class="review-controls">
            <WlButton
              v-for="n in [0, 74, 75, 90, 100]"
              :key="n"
              :aria-pressed="demo.usage === n"
              :disabled="demo.missing"
              size="sm"
              @click="demo.usage = n"
            >{{ n }} %</WlButton>
          </div>
          <div class="review-controls">
            <WlCheckbox v-model="demo.ticks">Деления</WlCheckbox>
            <WlCheckbox v-model="demo.stale">Данные устарели</WlCheckbox>
            <WlCheckbox v-model="demo.missing">Нет показаний</WlCheckbox>
          </div>
        </template>
        <template v-else-if="section.id === 'slider'">
          <div class="review-spread">
            <strong>Нагрузка</strong>
            <output aria-label="Нагрузка">{{ demo.level }} %</output>
          </div>
          <WlSlider
            v-model="demo.level"
            :zones="zones"
            :marks="[0, 25, 75, 100]"
            aria-label="Нагрузка"
          />
          <div class="review-controls">
            <WlButton
              v-for="n in [24, 50, 74]"
              :key="n"
              size="sm"
              @click="demo.level = n"
            >{{ n }} %</WlButton>
            <WlSwitch v-model="demo.gap">Оставить промежуток</WlSwitch>
          </div>
          <div class="review-spread">
            <strong>Рабочий диапазон</strong>
            <output aria-label="Рабочий диапазон">{{ demo.range.join(' – ') }} %</output>
          </div>
          <WlSlider
            v-model="demo.range"
            range
            :zones="zones"
            :marks="[0, 25, 75, 100]"
            start-label="Начало"
            end-label="Конец"
          />
        </template>
        <template v-else-if="section.id === 'percent'">
          <div class="review-math">
            <span>Позиция<strong>{{ demo.percent }} %</strong></span>
            <span>Температура<strong>{{ fmt.format(temperature) }} °C</strong></span>
            <span>Обратно<strong>{{ fmt.format(toPercent(temperature, min, max)) }} %</strong></span>
          </div>
          <WlSlider
            v-model="demo.percent"
            :min="-10"
            :max="110"
            :marks="[-10, 25, 50, 75, 110]"
            aria-label="Позиция, %"
          />
          <div class="review-controls">
            <WlButton
              v-for="n in [-10, 0, 25, 37, 50, 100, 110]"
              :key="n"
              size="sm"
              @click="demo.percent = n"
            >{{ n }} %</WlButton>
          </div>
          <WlSwitch v-model="demo.reversed">Перепутать границы</WlSwitch>
          <code>fromPercent({{ demo.percent }}, {{ min }}, {{ max }}) ≈ {{ fmt.format(temperature) }}</code>
        </template>
        <TableExample v-else-if="section.id === 'table'" />
        <template v-else-if="section.id === 'indicators'">
          <div class="review-controls">
            <WlSwitch v-model="demo.animated">Анимация</WlSwitch>
            <WlCheckbox v-model="demo.long">Длинная подпись</WlCheckbox>
          </div>
          <p v-if="reduced">Система сокращает движение. Выделение меняется сразу.</p>
          <strong>Вкладки</strong>
          <WlTabs
            v-model="demo.active"
            :items="tabs"
            :animated-indicator="demo.animated"
            :pt="{ tabList: { 'aria-label': 'Вкладки' } }"
          >
            <template #panel="{ item }">Открыт раздел «{{ item.label }}»</template>
          </WlTabs>
          <strong>Переключатель</strong>
          <div class="review-strip">
            <WlSegmented
              :model-value="demo.active"
              :options="segments"
              :animated-indicator="demo.animated"
              aria-label="Раздел"
              @update:model-value="demo.active = $event ?? demo.active"
            />
          </div>
          <strong>Меню</strong>
          <WlNavigationMenu
            :items="links"
            label="Меню разделов"
            :animated-indicator="demo.animated"
            :pt="{ link: { onClick: navigate } }"
          />
        </template>
        <template v-else-if="section.id === 'icons'">
          <div class="review-icons">
            <div v-for="icon in icons" :key="icon.key">
              <WlIcon
                :name="icon.key"
                :size="Number(demo.iconSize)"
                :title="demo.named ? icon.title : undefined"
                :class="{ 'review-tint': demo.accent }"
              />
              <code>{{ icon.key }}</code>
              <span>{{ icon.title }}</span>
            </div>
          </div>
          <div class="review-controls">
            <WlSegmented
              :model-value="demo.iconSize"
              :options="['16', '24', '36'].map(value => ({ value, label: value + ' px' }))"
              aria-label="Размер иконок"
              @update:model-value="demo.iconSize = $event ?? demo.iconSize"
            />
            <WlCheckbox v-model="demo.accent">Акцентный цвет</WlCheckbox>
            <WlCheckbox v-model="demo.named">Имена для скринридера</WlCheckbox>
          </div>
        </template>
        <HistoryChart v-else-if="section.id === 'history'" />
        <EventLog v-else-if="section.id === 'log'" />
        <template v-else-if="section.id === 'layout'">
          <a
            v-for="tool in tools"
            :key="tool.url"
            class="review-tool"
            :href="tool.url + '?theme=' + theme"
            target="_blank"
            rel="noopener"
          >
            <span><strong>{{ tool.title }}</strong>{{ tool.detail }}</span>
            <WlIcon name="arrow-up-right" :size="19" title="Открыть в новой вкладке" />
          </a>
        </template>
        <template v-else>
          <div class="review-spread"><strong>Тема интерфейса</strong><code>{{ screen }} px</code></div>
          <div class="review-controls">
            <WlButton
              v-for="item in themes"
              :key="item.id"
              :aria-pressed="theme === item.id"
              @click="theme = item.id"
            >{{ item.name }}</WlButton>
          </div>
          <WlInput v-model="demo.sample" clearable aria-label="Образец текста" />
          <div class="review-controls">
            <WlButton variant="primary" @click="demo.sampleSaved = demo.sample">Показать текст</WlButton>
            <WlButton @click="demo.sample = 'Щука у ёлки'">Вернуть текст</WlButton>
            <WlButton disabled>Недоступно</WlButton>
            <output v-if="demo.sampleSaved" aria-label="Сохранённый текст">{{ demo.sampleSaved }}</output>
          </div>
        </template>
      </div>
      <section class="review-checks" aria-label="Контрольные пункты">
        <div class="review-spread">
          <h2>Что проверить</h2>
          <span>{{ count(section.checks) }} из {{ section.checks.length }}</span>
        </div>
        <article
          v-for="entry in section.checks"
          :key="entry.id"
          :data-check="entry.id"
          :data-verdict="answers[entry.id]?.verdict"
        >
          <div class="review-instructions">
            <h3>{{ entry.title }}</h3>
            <p>{{ entry.action }}</p>
            <p class="review-expected">{{ entry.expected }}</p>
          </div>
          <div class="review-rate">
            <div role="group" :aria-label="entry.title">
              <button
                v-for="item in verdicts"
                :key="item.id"
                type="button"
                :data-state="item.id"
                :aria-pressed="answers[entry.id]?.verdict === item.id"
                @click="mark(entry.id, item.id)"
              >{{ item.name }}</button>
            </div>
            <details :open="answers[entry.id]?.verdict === 'issue'">
              <summary>{{ answers[entry.id]?.note ? 'Заметка добавлена' : 'Заметка' }}</summary>
              <textarea
                :value="answers[entry.id]?.note"
                :aria-label="'Заметка к пункту «' + entry.title + '»'"
                rows="3"
                placeholder="Что заметили?"
                @input="edit(entry.id, { note: ($event.target as HTMLTextAreaElement).value })"
              ></textarea>
            </details>
          </div>
        </article>
      </section>
      <footer class="review-spread">
        <a v-if="index" :href="'#' + sections[index - 1]!.id" class="review-link"><WlIcon name="arrow-left" :size="15" /> Назад</a>
        <span v-else>Повторное нажатие снимает отметку.</span>
        <a v-if="sections[index + 1]" :href="'#' + sections[index + 1]!.id" class="review-next">
          {{ sections[index + 1]!.title }} <WlIcon name="arrow-right" :size="15" />
        </a>
        <WlButton v-else variant="primary" @click="download">Скачать отчёт</WlButton>
      </footer>
      <div class="review-bottom">
        <span>Legato UI · {{ version }}</span>
        <button class="review-link" type="button" @click="clear">Стереть все отметки</button>
      </div>
    </main>
  </div>
</template>
