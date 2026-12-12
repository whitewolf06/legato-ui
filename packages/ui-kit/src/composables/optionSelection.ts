import { computed, toRaw } from "vue";
import { createWlSelectionIndex } from "../utils/selection";

export function sameOption(left: unknown, right: unknown): boolean {
  return Object.is(toRaw(left), toRaw(right));
}

export function useOptionSelection<T>(values: () => readonly T[]) {
  // Keep iteration reactive. Only unwrap individual keys for comparison.
  return computed(() => createWlSelectionIndex(values(), toRaw));
}
