import { computed } from "vue";
import type { WlOptionGroupChildrenResolver, WlOptionLabel, WlOptionLeaf } from "../selection-types";
import { prepareOptions } from "../utils/optionGroups";

export function useOptionGroups<Source, Children extends WlOptionGroupChildrenResolver<Source> | undefined>(
  sources: () => readonly Source[], children: () => Children,
  groupLabel: () => WlOptionLabel<Source> | undefined,
  label: () => WlOptionLabel<WlOptionLeaf<Source, Children>> | undefined,
  query: () => string
) {
  function prepare(search: string) {
    return prepareOptions<Source, Children>(sources(), children(), groupLabel(), label(), search);
  }
  const all = computed(() => prepare(""));
  const result = computed(() => query() ? prepare(query()) : all.value);
  return {
    allOptions: computed(() => all.value.options),
    filtered: computed(() => result.value.options),
    groups: computed(() => result.value.groups)
  };
}
