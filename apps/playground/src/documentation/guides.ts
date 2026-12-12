import type { DocumentationGuideSection, PlaygroundRoute } from "../navigation";
import guideMetadata from "./guide-metadata.json";

export const documentationGuideSections: readonly DocumentationGuideSection[] = ["installation", "why", "theming", "recipes", "accessibility", "how-it-is-built"];
interface GuideSection { id?: string; title: string; text: string; code?: string; demo?: PlaygroundRoute; source?: string }
export interface DocumentationGuide { title: string; description: string; sections: GuideSection[] }

export function documentationGuideHeadingId(section: DocumentationGuideSection, entry: GuideSection, index: number): string {
  return entry.id ?? `guide-${section}-${index}`;
}

const installationEntry = `import { createApp } from "vue";
import App from "./App.vue";

import "legato-ui/styles/reset.css";
import "legato-ui/styles/base.css";
import "legato-ui/styles/primitives.css";
import "legato-ui/styles/fonts/legato.css";
import "legato-ui/themes/legato.css";

document.documentElement.dataset.wlTheme = "legato";
createApp(App).mount("#app");`;

function firstButton(label: string): string {
  return `<script setup lang="ts">
import { ref } from "vue";
import { WlButton } from "legato-ui";

const count = ref(0);
</script>

<template>
  <WlButton @click="count++">${label} {{ count }}</WlButton>
</template>`;
}

const russianLabels = `import { WlConfig, wlLocaleRu } from "legato-ui";

const app = createApp(App);
app.use(WlConfig, { locale: wlLocaleRu });
app.mount("#app");`;

const themes = `import "legato-ui/styles/base.css";
import "legato-ui/styles/fonts/legato.css";
import "legato-ui/themes/legato.css";
import "./theme.css";

document.documentElement.dataset.wlTheme = "legato";
document.documentElement.dataset.wlBrand = "my-brand";`;
const generatedTheme = `import { createWlTheme } from "legato-ui/theme";

const result = createWlTheme({
  schemaVersion: 2,
  name: "my-brand",
  baseTheme: "legato",
  palette: { primary: "#245bd1" },
  overrides: { "--wl-card-padding-inline": "1.25rem" },
  mode: "delta"
});
// result.css, result.overrides, result.contrast`;
const themeCommand = `pnpm exec legato-theme --config my-brand.theme.json --output src/theme.css
pnpm exec legato-theme --config my-brand.theme.json --output src/theme.css --check`;
const sources: Record<"en" | "ru", Record<DocumentationGuideSection, DocumentationGuide>> = {
  en: {
    installation: { ...guideMetadata.en.installation, sections: [
      {
        id: "install-requirements",
        title: "Requirements",
        text: "Start with a Vue 3 application. Legato UI requires Vue 3.4 or later in the Vue 3 series. If your project uses TypeScript, use version 5.4 or later."
      },
      {
        id: "install-package",
        title: "Install the package",
        text: "Run the command from your application directory. If Vue is missing from its dependencies, add vue with the same package manager."
      },
      {
        id: "install-styles",
        title: "Load styles and a theme",
        text: "Add the imports to your application entry, such as main.ts. The example uses Legato and Legato Sans. The reset and layout utilities are optional. For dark mode, import themes/legato-dark.css and set data-wl-theme to legato-dark. For SSR, set the attribute in the server-rendered HTML.",
        code: installationEntry
      },
      {
        id: "install-first-component",
        title: "Render your first component",
        text: "Paste this example into App.vue and start your application. The number on the button increases on each click.",
        code: firstButton("Clicks")
      },
      {
        id: "install-locale",
        title: "Set built-in labels to Russian",
        text: "Built-in labels use English by default. In main.ts replace the createApp and mount line with this setup to enable Russian labels for the application.",
        code: russianLabels
      }
    ] },
    why: { ...guideMetadata.en.why, sections: [
      { title: "A small application contract", text: "Vue is the library's only required peer dependency. Routing, network requests and business state belong to your application. Import reset, base styles and a theme explicitly." },
      { title: "Choose built-in text for your application", text: "The 1.0 source uses English when locale configuration is omitted. To keep Russian text, install WlConfig with wlLocaleRu in your app entry point. Missing fields in partial locales use English; spread the full preset before custom overrides. The Playground selects a preset explicitly when its language changes. Copied SFCs use their host app's configuration. This migration is part of the prepared 1.0 release candidate; publication is a separate step.", code: 'import { WlConfig, wlLocaleRu } from "legato-ui";\napp.use(WlConfig, { locale: wlLocaleRu });\n// A Russian preset with one application-specific label:\n// app.use(WlConfig, { locale: { ...wlLocaleRu, accept: "Продолжить" } });' },
      { title: "Override a label when your app needs it", text: "Omitted or undefined text props follow the current locale. An explicit string, including an empty string, keeps priority; keep a meaningful accessible name when suppressing text. Change locale from a component through useWlConfig().setLocale(...): mounted controls update and other Vue applications keep their own configuration. Application content, slots and custom prop strings remain your app's translations.", code: 'import { useWlConfig, wlLocaleRu } from "legato-ui";\nconst configuration = useWlConfig();\nconfiguration.setLocale(wlLocaleRu);\nconfiguration.setLocale(undefined); // Restore the English fallback in 1.0.' },
      { title: "Four active themes", text: "Choose Legato, Legato Dark, Classic or Classic Dark in the Playground. All four use the same components. Gavia, Gavia Dark and Newspaper are deprecated, and existing package imports still work." },
      { title: "Start with a working consumer", text: "The repository includes Vite, Nuxt and custom-theme starters. Examples on component pages use the same SFC source as the copy button. Browser and manual assistive-technology acceptance are recorded separately from unit checks." }
    ] },
    theming: { ...guideMetadata.en.theming, sections: [
      { title: "Apply a brand layer to a complete theme", text: "Import base.css, fonts/legato.css and themes/legato.css, then your brand CSS. Set data-wl-theme=\"legato\" and data-wl-brand=\"my-brand\" on the same element. This also applies to nested themes because inherited aliases can retain the parent palette. The full guide explains the palette roles for actions, links, focus and selection.", code: themes },
      { title: "Select a theme before mounting", text: "Set data-wl-theme on the document root or a containing element. The public theme composable can resolve light, dark and system preferences. Use its early initialization script to avoid a flash of the wrong mode.", code: 'import { useWlTheme } from "legato-ui/composables";\nconst theme = useWlTheme({ themes: { light: "legato", dark: "legato-dark" } });' },
      { title: "Keep application transitions under your control", text: "The themes option also accepts a reactive getter. Map both light and dark to the user's explicit selection to keep it independent of OS changes. With target: () => null, useWlTheme only resolves the choice, so your application can apply it inside its own snapshot transition. resolveWlTheme is the pure SSR/early-resolution helper; wlThemeInitScript accepts a static pair." },
      { title: "Choose a stable decorative color", text: "getWlColorFromString maps the same trimmed NFC name to the same palette entry during SSR and in the browser. Its default palette returns foundation token references; pass an ordered nonempty palette for your brand. Keep the person's name and check contrast separately: the mapping does not guarantee unique or accessible foreground colors.", code: 'import { getWlColorFromString } from "legato-ui/utils";\nconst outline = getWlColorFromString("Anna Mikhailova");\nconst brandOutline = getWlColorFromString("Anna Mikhailova", ["coral", "indigo"] as const);' },
      { title: "Choose props, slots and pass-through sections", text: "Use props for documented variants and behavior, tokens for shared visual roles, and slots for application content. WlConfig.pt sets app defaults; a local pt prop customizes one instance. Class and style values merge in default → app → instance order. Add your own class through class or a documented pt section, then style that class in application CSS. Preserve accessible names, focus and event handlers. Icon buttons use their own iconButton configuration." },
      { title: "Check the colors your application uses", text: "Check normal, hover and active action text, links on each surface, selected text and focus against adjacent surfaces. Aim for 4.5:1 for ordinary text and 3:1 for relevant control boundaries and focus indicators. The starter records specific color pairs; those checks do not certify every component state, custom content or dark mode. Use a separate palette and repeat the checks for each supported base theme." },
      { title: "Generate CSS from user settings", text: "createWlTheme from legato-ui/theme returns CSS, computed overrides and a report for selected contrast pairs. Palette changes follow the base theme, then manual overrides win. Full mode creates a complete custom theme; delta keeps the base and brand on the same element. The function has no Vue, DOM or Node runtime imports.", code: generatedTheme },
      { title: "Keep a config for builds and CI", text: "Download JSON v2 from Theme Builder and pass it unchanged to gavia-theme. The config contains user inputs; generated bindings remain output. The CLI needs Node 22.13+. Its --check mode writes nothing and fails on stale CSS or failed contrast pairs. Old v1 exports retain palette-only import behavior; their derived fields do not become manual overrides.", code: themeCommand }
    ] },
    recipes: { ...guideMetadata.en.recipes, sections: [
      { title: "Keep operations in the consumer", text: "Recipes compose public components. Replace simulated application operations with your API and preserve loading, failure, cancel and retry paths. Each selected recipe loads its own live component and copyable SFC." },
      { title: "Format binary file sizes", text: "formatWlBytes keeps 1024-based units and Intl formatting for existing two-argument calls. The optional third argument supplies unit labels, a decimal separator, grouping, precision and a maximum unit. FileUpload uses it while preserving its 0.x locale overrides, rounding and megabyte cap.", code: 'import { formatWlBytes } from "legato-ui/utils";\nformatWlBytes("en", 1536);\nformatWlBytes("en", 1536, { unitLabels: { kilobyte: "KiB" } });' }
    ] },
    accessibility: { ...guideMetadata.en.accessibility, sections: [
      { title: "Names and descriptions", text: "Give icon-only controls an aria-label. WlField exposes inputId, labelId and ariaDescribedby: bind labelId to aria-labelledby on composite controls, and bind descriptions to the actual focusable input." },
      { title: "Keyboard and focus", text: "Tab moves between controls. Arrow keys move inside listboxes, tabs, menus, groups and toolbars according to their orientation. Escape closes only the top applicable overlay. Modal dialogs keep focus inside and restore it to the opener after closing." },
      { title: "What your application owns", text: "Provide meaningful labels, errors, alternative text, table captions and loading outcomes. Preserve native modified-link behavior. Test keyboard operation and visible focus with your content across the themes your application uses, on desktop and mobile." },
      { title: "Manual acceptance", text: "Record browser, operating system, NVDA/VoiceOver versions, date and results in the maintainer protocol. Unit, browser and ARIA snapshot checks do not substitute for this manual acceptance." }
    ] },
    "how-it-is-built": { ...guideMetadata.en["how-it-is-built"], sections: [
      {
        title: "From a color choice to a CSS theme",
        text: "Pick an accent in the theme builder, check it against the surface and export CSS. The token source connects the palette, semantic roles and component properties. The same source generates the TypeScript catalogue and theme overrides.",
        demo: { view: "theme-builder" },
        source: "packages/ui-kit/tokens/source.json"
      },
      {
        title: "Why a virtual list can still be slow",
        text: "The list mounted fewer than 30 options but still compared every value with the selection. Indexing the selected keys reduced the median for 10,000 options from 4,222 to 18 ms on Vue 3.5.40. This three-run jsdom experiment measures selection through two Vue ticks, excluding browser paint. The range helper also works outside Vue.",
        demo: { view: "docs", component: "WlMultiSelect" },
        source: "docs/guide/collection-performance.md",
        code: `import { getWlVirtualRange, createWlSelectionIndex, toggleWlSelection } from "legato-ui/utils"

const ids = Array.from({ length: 10_000 }, (_, id) => id)
const range = getWlVirtualRange({
  count: ids.length, itemHeight: 40, viewportHeight: 400, offset: 800, overscan: 2
})
const visible = ids.slice(range.start, range.end)
const current = [1, 20]
const marked = visible.filter(createWlSelectionIndex(current).has)
const next = toggleWlSelection(current, visible)`
      },
      {
        title: "How a column determines the slot type",
        text: "In the project files example, size is a number. TypeScript follows the key into the cell-size slot, so formatting the value requires no cast. Select a file, then collapse the folder. Expansion and selection are separate models keyed by stable IDs.",
        demo: { view: "docs", component: "WlTreeTable" },
        source: "apps/playground/src/design-system/examples/WlTreeTable.vue",
        code: "<template #cell-size=\"{ value }\">{{ value.toLocaleString() }}</template>"
      },
      {
        title: "What a release report proves",
        text: "Compare the tested revision and version before using its coverage numbers. Alongside component tests, the release workflow checks a packed consumer, Vue 3.4 and 3.5, hydration and browser interactions. Assistive technology sessions require separate observations.",
        demo: { view: "docs", section: "quality" },
        source: "docs/maintainers/quality.md"
      },
      {
        title: "From a table to a sales dashboard",
        text: "Start with a few orders, then sort by amount and keep the same ID selected. The server example aborts stale requests and leaves the last page visible on failure. The sales dashboard combines those controls with filters and summary cards. Data ownership stays with the application.",
        demo: { view: "docs", component: "WlDataTable" },
        source: "apps/playground/src/design-system/table-examples/Server.vue"
      }
    ] }
  },
  ru: {
    installation: { ...guideMetadata.ru.installation, sections: [
      {
        id: "install-requirements",
        title: "Что понадобится",
        text: "Начните с проекта на Vue 3. Legato UI поддерживает Vue начиная с 3.4 в ветке 3.x. Если используете TypeScript, понадобится версия 5.4 или новее."
      },
      {
        id: "install-package",
        title: "Установка пакета",
        text: "Выполните команду из папки приложения. Если в зависимостях проекта ещё нет Vue, добавьте пакет vue тем же менеджером."
      },
      {
        id: "install-styles",
        title: "Стили и тема",
        text: "Добавьте импорты в точку входа приложения, например в main.ts. В примере используются тема Legato и шрифт Legato Sans. Сброс стилей и классы для компоновки можно подключать по необходимости. Для тёмной темы импортируйте themes/legato-dark.css и задайте legato-dark в data-wl-theme. Если используете SSR, задайте атрибут в HTML на сервере.",
        code: installationEntry
      },
      {
        id: "install-first-component",
        title: "Первый компонент",
        text: "Вставьте пример в App.vue и запустите приложение. При каждом нажатии число на кнопке увеличится.",
        code: firstButton("Нажатий")
      },
      {
        id: "install-locale",
        title: "Подписи на русском",
        text: "По умолчанию встроенные подписи отображаются на английском. Чтобы перевести их на русский, замените в main.ts строку с createApp и mount на этот вариант.",
        code: russianLabels
      }
    ] },
    why: { ...guideMetadata.ru.why, sections: [
      { title: "Понятный контракт приложения", text: "Vue — единственная обязательная peer-зависимость библиотеки. Роутинг, запросы и бизнес-состояние остаются в вашем приложении. Reset, базовые стили и тему вы подключаете явно." },
      { title: "Выберите язык встроенных подписей", text: "В исходниках для 1.0 без настройки локали используется английский. Чтобы сохранить русский, подключите WlConfig с wlLocaleRu в точке входа приложения. Пропущенные поля частичной локали берутся из английского пресета: для своей русской локали сначала разверните wlLocaleRu. Витрина явно выбирает пресет при смене языка. Скопированный SFC использует настройки приложения, в которое вы его вставите. Эта миграция входит в подготовленный релиз-кандидат 1.0. Публикация выполняется отдельно.", code: 'import { WlConfig, wlLocaleRu } from "legato-ui";\napp.use(WlConfig, { locale: wlLocaleRu });\n// Русский пресет со своей подписью:\n// app.use(WlConfig, { locale: { ...wlLocaleRu, accept: "Продолжить" } });' },
      { title: "Переопределите нужную подпись", text: "Если текстовый prop пропущен или равен undefined, компонент берёт текст из текущей локали. Явная строка, в том числе пустая, имеет приоритет. Убирая текст, сохраните понятное доступное имя. Меняйте локаль из компонента через useWlConfig().setLocale(...): смонтированные контролы обновятся, а другие Vue-приложения сохранят свои настройки. Тексты приложения, слотов и собственных props вы переводите на стороне приложения.", code: 'import { useWlConfig, wlLocaleRu } from "legato-ui";\nconst configuration = useWlConfig();\nconfiguration.setLocale(wlLocaleRu);\nconfiguration.setLocale(undefined); // Вернуть английский fallback в 1.0.' },
      { title: "Четыре актуальные темы", text: "В Playground можно выбрать Legato, Legato Dark, Classic или Classic Dark. Во всех четырёх темах работают одни и те же компоненты. Gavia, Gavia Dark и Newspaper устарели, их импорты из пакета по-прежнему работают." },
      { title: "Начните с рабочего примера", text: "В репозитории есть стартовые проекты для Vite, Nuxt и своей темы. Витрина и кнопка копирования берут код из одного SFC. Проверки в браузере и ручная приёмка со скринридером учитываются отдельно от unit-тестов." }
    ] },
    theming: { ...guideMetadata.ru.theming, sections: [
      { title: "Добавьте слой бренда к готовой теме", text: "Подключите base.css, fonts/legato.css и themes/legato.css, затем свой CSS. Задайте data-wl-theme=\"legato\" и data-wl-brand=\"my-brand\" на одном элементе. Это касается и вложенных тем. Иначе унаследованные токены могут сохранить палитру родителя. В полном руководстве описано, какие токены задают цвета действий, ссылок, фокуса и выбранных элементов.", code: themes },
      { title: "Выберите тему до монтирования", text: "Задайте data-wl-theme корневому элементу документа или контейнеру. Публичный composable определяет светлый, тёмный и системный режимы. Его ранний скрипт помогает избежать вспышки другой темы при загрузке.", code: 'import { useWlTheme } from "legato-ui/composables";\nconst theme = useWlTheme({ themes: { light: "legato", dark: "legato-dark" } });' },
      { title: "Управляйте переходом в приложении", text: "В themes можно передать реактивную функцию. Если пользователь выбрал конкретную тему, укажите её в обоих полях light и dark: смена системного режима её не заменит. С target: () => null composable только определяет тему, а приложение применяет её внутри своего перехода. Для SSR и раннего выбора есть чистая функция resolveWlTheme. Ранний скрипт wlThemeInitScript принимает обычную пару, без реактивной функции." },
      { title: "Закрепите декоративный цвет за именем", text: "getWlColorFromString выбирает для одного имени один элемент палитры и при SSR, и в браузере. Пробелы по краям убираются, Unicode приводится к NFC. По умолчанию функция возвращает ссылки на базовые токены; для своего бренда передайте непустую палитру в фиксированном порядке. Сохраните имя человека и отдельно проверьте контраст: цвет не служит уникальным идентификатором.", code: 'import { getWlColorFromString } from "legato-ui/utils";\nconst outline = getWlColorFromString("Анна Михайлова");\nconst brandOutline = getWlColorFromString("Анна Михайлова", ["coral", "indigo"] as const);' },
      { title: "Выберите props, слоты или pt", text: "Props задают варианты и поведение компонента, токены — общие визуальные роли, слоты — содержимое приложения. WlConfig.pt задаёт общие настройки, локальный pt — настройки одного экземпляра. Class и style объединяются в порядке: библиотека → приложение → экземпляр. Добавьте свой класс через class или документированную секцию pt и оформите его в CSS приложения. Сохраните доступные имена, фокус и обработчики событий. Для кнопок с иконкой служит отдельный ключ iconButton." },
      { title: "Проверьте цвета в своём приложении", text: "Проверьте текст кнопки в обычном состоянии, при наведении и нажатии, ссылки на каждой поверхности, текст выбранных элементов и фокус рядом с соседними поверхностями. Для обычного текста нужен контраст 4,5:1, для значимых границ элементов управления и индикатора фокуса — 3:1. В примере перечислены конкретные пары цветов. Их проверка не подтверждает доступность всех состояний, вашего содержимого или тёмной темы. Для каждой поддерживаемой базовой темы задайте отдельную палитру и повторите проверки." },
      { title: "Сгенерируйте CSS из настроек", text: "createWlTheme из legato-ui/theme возвращает CSS, вычисленные overrides и отчёт по выбранным парам контраста. Сначала применяется базовая тема, затем палитра и ручные overrides. Режим full создаёт полную тему, а delta требует базовую тему и бренд на одном элементе. Функция не импортирует Vue, DOM или Node-модули во время выполнения.", code: generatedTheme },
      { title: "Храните конфиг для сборки и CI", text: "Скачайте JSON v2 из конструктора и передайте его в gavia-theme без смены формата. В конфиге хранятся пользовательские настройки, вычисленные связи остаются в результате. Для команды нужен Node 22.13+. Режим --check ничего не записывает и сообщает об устаревшем CSS или провале контраста. Старый v1 по-прежнему читается как палитра; его вычисленные поля не становятся ручными overrides.", code: themeCommand }
    ] },
    recipes: { ...guideMetadata.ru.recipes, sections: [
      { title: "Операции остаются у потребителя", text: "Рецепты собираются из публичных компонентов. Замените учебные операции своими запросами и сохраните загрузку, ошибку, отмену и повтор. Выбранный рецепт отдельно загружает живой пример и SFC для копирования." },
      { title: "Форматируйте размер файла", text: "formatWlBytes сохраняет шаг 1024 и формат Intl для прежнего вызова с двумя аргументами. В третьем аргументе можно задать подписи единиц, десятичный разделитель, группировку, точность и предельную единицу. FileUpload использует этот же форматтер: настройки локали 0.x, округление и предел в мегабайтах сохраняются.", code: 'import { formatWlBytes } from "legato-ui/utils";\nformatWlBytes("ru", 1536);\nformatWlBytes("ru", 1536, { unitLabels: { kilobyte: "КиБ" } });' }
    ] },
    accessibility: { ...guideMetadata.ru.accessibility, sections: [
      { title: "Имена и описания", text: "Задайте aria-label кнопкам без текста. WlField передаёт inputId, labelId и ariaDescribedby: для составного контрола свяжите labelId с aria-labelledby, а описания — с элементом, который получает фокус." },
      { title: "Клавиатура и фокус", text: "Tab переводит фокус между контролами. Стрелки перемещают его внутри списков, вкладок, меню, групп и панелей действий с учётом ориентации. Escape закрывает верхний подходящий оверлей. Модальное окно удерживает фокус и возвращает его после закрытия." },
      { title: "Что задаёт приложение", text: "Добавьте понятные подписи, ошибки, альтернативный текст, заголовки таблиц и результаты загрузки. Сохраните обычное поведение ссылок с клавишами-модификаторами. Проверьте клавиатуру и видимый фокус со своими данными в темах приложения на компьютере и телефоне." },
      { title: "Ручная приёмка", text: "Запишите браузер, ОС, версии NVDA или VoiceOver, дату и результаты в протокол мейнтейнера. Unit-тесты, браузерные проверки и ARIA-снимки дополняют эту приёмку." }
    ] },
    "how-it-is-built": { ...guideMetadata.ru["how-it-is-built"], sections: [
      {
        title: "От цвета в конструкторе до CSS-темы",
        text: "Выберите акцентный цвет в конструкторе, проверьте контраст с фоном и выгрузите CSS. В исходнике токенов видно, как цвет палитры связан с его назначением и свойствами компонентов. Из этого же файла получаются типы и темы.",
        demo: { view: "theme-builder" },
        source: "packages/ui-kit/tokens/source.json"
      },
      {
        title: "Почему виртуальный список тормозил при выборе всех строк",
        text: "В DOM было меньше 30 вариантов, а проверка выбора обходила массив для каждой строки. После индексации ключей медиана выбора 10 000 значений на Vue 3.5.40 снизилась с 4 222 до 18 мс. В каждом из трёх запусков в jsdom измеряли время от клика до двух циклов обновления Vue. Отрисовка в браузере в замер не входит. Диапазон видимых элементов можно рассчитать и без Vue.",
        demo: { view: "docs", component: "WlMultiSelect" },
        source: "docs/guide/collection-performance.md",
        code: `import { getWlVirtualRange, createWlSelectionIndex, toggleWlSelection } from "legato-ui/utils"

const ids = Array.from({ length: 10_000 }, (_, id) => id)
const range = getWlVirtualRange({
  count: ids.length, itemHeight: 40, viewportHeight: 400, offset: 800, overscan: 2
})
const visible = ids.slice(range.start, range.end)
const current = [1, 20]
const marked = visible.filter(createWlSelectionIndex(current).has)
const next = toggleWlSelection(current, visible)`
      },
      {
        title: "Как колонка определяет тип значения в слоте",
        text: "В таблице файлов поле size имеет тип number. По ключу колонки TypeScript выводит тип value в слоте cell-size. Число можно отформатировать без приведения типа. Выберите файл и сверните папку. Выбор сохранится, потому что у раскрытия и выбора отдельные модели со стабильными ключами.",
        demo: { view: "docs", component: "WlTreeTable" },
        source: "apps/playground/src/design-system/examples/WlTreeTable.vue",
        code: "<template #cell-size=\"{ value }\">{{ value.toLocaleString() }}</template>"
      },
      {
        title: "Что подтверждает отчёт о выпуске",
        text: "Сначала сверьте версию и ревизию отчёта. В процессе выпуска проверяются установка архива в приложение, Vue 3.4 и 3.5, гидратация и взаимодействие в браузере. Для проверки со скринридерами нужны отдельные результаты ручного прогона.",
        demo: { view: "docs", section: "quality" },
        source: "docs/maintainers/quality.md"
      },
      {
        title: "От таблицы заказов до кабинета продаж",
        text: "Откройте таблицу заказов, измените сортировку и проследите за выбранной строкой. В примере с загрузкой можно отменить запрос или повторить его после ошибки. Предыдущие данные останутся на экране. В кабинете продаж рядом с таблицей появляются фильтры и сводные показатели.",
        demo: { view: "docs", component: "WlDataTable" },
        source: "apps/playground/src/design-system/table-examples/Server.vue"
      }
    ] }
  }
};

export function documentationGuide(section: DocumentationGuideSection, locale: string): DocumentationGuide {
  return sources[locale === "ru" ? "ru" : "en"][section];
}
