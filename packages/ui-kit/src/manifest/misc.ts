import { defineComponentManifest } from "./types";
import { WL_ICON_NAMES } from "./values";

export const miscManifest = /* @__PURE__ */ defineComponentManifest([
  {
    name: "WlVisuallyHidden",
    category: "misc",
    description: "Text for assistive technology with an optional focus reveal.",
    props: [
      { name: "focusable", type: "boolean", default: false, description: "Reveal the content while a descendant has keyboard focus." }
    ],
    slots: [],
    emits: []
  },
  {
    name: "WlKbd",
    category: "misc",
    description: "A key or a combination of keys.",
    props: [
      { name: "keys", type: "union", description: "A single key or a chord in reading order." },
      { name: "separator", type: "string", default: "+", description: "Visual delimiter between keys." }
    ],
    slots: [],
    emits: []
  },
  {
    name: "WlField",
    category: "misc",
    description:
      "Подпись, подсказка и ошибка для поля формы. Слот передаёт id, ariaDescribedby и invalid — их нужно связать с полем.",
    props: [
      { name: "label", type: "string", description: "Подпись поля." },
      { name: "required", type: "boolean", default: false, description: "Звёздочка у обязательного поля." },
      { name: "hint", type: "string", description: "Подсказка под полем." },
      { name: "error", type: "string", description: "Текст ошибки. Подсказка остаётся видимой." },
      { name: "id", type: "string", description: "id поля; по умолчанию создаётся wl-field-<uid>." },
      { name: "announceError", type: "boolean", description: "Объявлять изменения ошибки. По умолчанию ошибка связана с полем без live-области.", default: false },
      { name: "pt", type: "object", description: "Атрибуты внутренних элементов." }
    ],
    slots: [
      {
        name: "default",
        description: "Поле формы; scope: { id, inputId, labelId, ariaDescribedby, ariaInvalid, invalid, required }."
      }
    ],
    emits: []
  },
  {
    name: "WlIcon",
    category: "misc",
    description: "SVG-иконка из набора Legato UI. Без name показывает свою иконку из слота.",
    props: [
      { name: "name", type: "icon", values: WL_ICON_NAMES, description: "Имя иконки из набора." },
      {
        name: "size",
        type: "union",
        default: 18,
        description: "Размер: number (px) или string (CSS), например \"1em\"."
      }
    ],
    slots: [{ name: "default", description: "Своя иконка; показывается, если name не задан." }],
    emits: []
  }
]);
