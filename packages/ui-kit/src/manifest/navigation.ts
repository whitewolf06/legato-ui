import { defineComponentManifest } from "./types";

export const navigationManifest = /* @__PURE__ */ defineComponentManifest([
  {
    name: "WlStepper",
    category: "navigation",
    description: "A step list and current panel with application-controlled transitions.",
    props: [
      { name: "items", type: "array", required: true },
      { name: "clickable", type: "boolean" },
      { name: "orientation", type: "enum", values: ["horizontal", "vertical"], default: "horizontal" },
      { name: "canGoBack", type: "boolean", default: true },
      { name: "canGoNext", type: "boolean", default: true },
      { name: "pt", type: "object" }
    ],
    slots: [{ name: "default" }, { name: "actions" }],
    emits: [],
    model: { name: "current", type: "number" }
  },
  {
    name: "WlNavigationMenu",
    category: "navigation",
    description: "A landmark with links and one level of disclosure groups.",
    props: [
      { name: "items", type: "array", required: true },
      { name: "label", type: "string" },
      { name: "orientation", type: "enum", values: ["horizontal", "vertical"], default: "horizontal" },
      { name: "pt", type: "object" }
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
