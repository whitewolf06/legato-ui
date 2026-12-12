import type { Ref } from "vue";
import { computed } from "vue";
import type { WlVirtualOptions } from "../selection-types";
import type { WlOptionSection } from "../utils/optionGroups";
import { flatOptionWindow, groupedOptionWindow, indexOptionLines } from "../utils/optionWindow";
import { useWlVirtualizer } from "./useWlVirtualizer";

export function useVirtualOptions<Source, Option>(
  virtual: () => WlVirtualOptions | undefined,
  list: Ref<HTMLElement | null>,
  options: () => readonly Option[],
  groups?: () => WlOptionSection<Source, Option>[] | undefined
) {
  const enabled = computed(() => Boolean(virtual()));
  const settings = computed(() => {
    const value = virtual();
    return typeof value === "object" ? value : undefined;
  });
  const itemHeight = computed(() => {
    const height = settings.value?.itemHeight;
    return height !== undefined && Number.isFinite(height) ? Math.max(24, height) : 36;
  });
  const index = computed(() => {
    const source = groups?.();
    return enabled.value && source ? indexOptionLines(source) : undefined;
  });
  const { range, totalSize, scrollToIndex } = useWlVirtualizer({
    count: () => index.value?.lines.length ?? options().length,
    container: () => enabled.value ? list.value : null,
    itemHeight, overscan: () => settings.value?.overscan,
    initialVisibleCount: () => Math.ceil(240 / itemHeight.value)
  });
  const visibleGroups = computed(() => {
    const source = groups?.();
    if (!source) {
      const items = options();
      return flatOptionWindow<Source, Option>(items, enabled.value ? range.value : { start: 0, end: items.length });
    }
    if (index.value) return groupedOptionWindow(source, index.value.lines, range.value);
    return source.map((group, groupIndex) => ({ ...group, groupIndex, showHeading: group.group !== undefined }));
  });
  const before = computed(() => range.value.start * itemHeight.value);
  const after = computed(() => totalSize.value - range.value.end * itemHeight.value);
  function scrollToOption(optionIndex: number): boolean {
    if (!enabled.value) return false;
    const line = index.value ? index.value.optionLines[optionIndex] : optionIndex;
    if (line !== undefined) scrollToIndex(line);
    return true;
  }
  function isRendered(optionIndex: number): boolean {
    if (!enabled.value) return true;
    const line = index.value ? index.value.optionLines[optionIndex] : optionIndex;
    return line !== undefined && line >= range.value.start && line < range.value.end;
  }
  return { enabled, visibleGroups, itemHeight, before, after, scrollToOption, isRendered };
}
