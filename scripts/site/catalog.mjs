import { readdirSync, readFileSync } from "node:fs";

const kit = new URL("../../packages/ui-kit/", import.meta.url);
const plural = new Intl.PluralRules("ru");

export function catalogSize() {
  const api = JSON.parse(readFileSync(new URL("src/manifest/api.generated.json", kit), "utf8"));
  return {
    components: Object.keys(api).length,
    icons: readdirSync(new URL("icons/", kit)).filter((name) => name.endsWith(".svg")).length
  };
}

/** Refresh catalogue copy as part of site assembly, including the static social metadata. */
export function syncCatalogCounts(html, { components, icons } = catalogSize()) {
  const label = plural.select(components);
  const icon = plural.select(icons);
  const noun = label === "one" ? "компонент" : label === "few" ? "компонента" : "компонентов";
  const iconNoun = icon === "one" ? "иконка" : icon === "few" ? "иконки" : "иконок";
  return html
    .replace(/\d+ компонент(?:ов|а)?(?=[\s<,.])/gu, components + " " + noun)
    .replace(/\d+ SVG-икон(?:ка|ки|ок)(?=[\s<,.])/gu, icons + " SVG-" + iconNoun)
    .replace(/<b data-catalog-count>\d+<\/b>/gu, "<b data-catalog-count>" + components + "</b>");
}
