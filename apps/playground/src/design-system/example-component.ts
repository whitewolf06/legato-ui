import { type Component, defineAsyncComponent } from "vue";
import PlaygroundPageLoading from "../PlaygroundPageLoading.vue";

const modules = import.meta.glob<{ default: Component }>(["./examples/*.vue", "./table-examples/*.vue"]);
const sources = import.meta.glob<string>(["./examples/*.vue", "./table-examples/*.vue"], { query: "?raw", import: "default" });
const examples = Object.fromEntries(Object.entries(modules).map(([path, loader]) => [
  path, defineAsyncComponent({ loader, loadingComponent: PlaygroundPageLoading, errorComponent: PlaygroundPageLoading, delay: 0 })
]));

export function playgroundExample(name: string, variant?: string) {
  const path = variant ? "./table-examples/" + variant + ".vue" : `./examples/${name}.vue`;
  return { component: examples[path], loadSource: sources[path] };
}
