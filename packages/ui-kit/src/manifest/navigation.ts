import { defineComponentManifest } from "./types";

export const navigationManifest = /* @__PURE__ */ defineComponentManifest([
  {
    name: "WlSkipLink",
    category: "navigation",
    description: "A keyboard shortcut to a page landmark.",
    props: [
      { name: "target", type: "string", required: true, description: "Destination element ID, with or without a leading hash." }
    ],
    slots: [],
    emits: []
  },
  {
    name: "WlStepper",
    category: "navigation",
    description: "A step list and current panel with application-controlled transitions.",
    props: [
      { name: "items", type: "array", required: true, description: "Ordered step descriptors." },
      { name: "clickable", type: "boolean", description: "Allow activating a step directly through the step list." },
      { name: "orientation", type: "enum", values: ["horizontal", "vertical"], default: "horizontal", description: "Direction of the step list and its arrow-key navigation." },
      { name: "canGoBack", type: "boolean", default: true, description: "Allow the default Back action." },
      { name: "canGoNext", type: "boolean", default: true, description: "Allow the default Next action. Applications own validation." },
      { name: "pt", type: "object", description: "Attributes for the wrapper, steps, panel and actions." }
    ],
    slots: [{ name: "default" }, { name: "actions" }],
    emits: [{ name: "update:current", payload: "number", description: "The zero-based index requested by a step or navigation action." }],
    model: { name: "current", type: "number", description: "Zero-based index of the current step and panel." }
  },
  {
    name: "WlNavigationMenu",
    category: "navigation",
    description: "A landmark with links and one level of disclosure groups.",
    props: [
      { name: "items", type: "array", required: true, description: "Links and one level of disclosure groups." },
      { name: "label", type: "string", description: "Accessible name of the navigation landmark." },
      { name: "orientation", type: "enum", values: ["horizontal", "vertical"], default: "horizontal", description: "Layout of the top-level links and groups." },
      { name: "animatedIndicator", type: "boolean", default: false, description: "Animate the indicator when the active item changes." },
      { name: "pt", type: "object", description: "Attributes of the landmark, lists, items, links and disclosures." }
    ],
    slots: [{ name: "link" }],
    emits: []
  },
  {
    name: "WlContextMenu",
    category: "navigation",
    description: "Pointer and keyboard context menu with nested and checked items.",
    props: [],
    slots: [],
    emits: []
  },
  {
    name: "WlToolbar",
    category: "navigation",
    description: "One keyboard stop for a labelled group of related actions.",
    props: [],
    slots: [],
    emits: []
  },
  {
    name: "WlBreadcrumbs",
    category: "navigation",
    description: "Хлебные крошки: путь к текущей странице. Последний пункт — без ссылки.",
    props: [
      {
        name: "items",
        type: "array",
        default: [],
        description: "WlBreadcrumbItem[]: { label, to?, href?, icon? }."
      },
      { name: "pt", type: "object", description: "Атрибуты внутренних элементов Legato UI." }
    ],
    slots: [],
    emits: []
  },
  {
    name: "WlSteps",
    category: "navigation",
    description: "Шаги процесса. Пройденные отмечены галочкой, текущий выделен.",
    props: [
      { name: "items", type: "array", default: [], description: "WlStepItem[]: { label }." },
      { name: "current", type: "number", default: 0, description: "Индекс текущего шага, начиная с 0." }
    ],
    slots: [],
    emits: []
  }
]);
