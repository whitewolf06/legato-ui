import type { Ref } from "vue";
import { computed } from "vue";
import type { WlVirtualOptions } from "../selection-types";
import type { WlOptionSection } from "./optionGroups";
import { useWlVirtualizer } from "../composables/useWlVirtualizer";

interface VisibleGroup<Source, Option> extends WlOptionSection<Source, Option> {
  groupIndex: number;
  showHeading: boolean;
}

export function useVirtualOptions<Source, Option>(
  virtual: () => WlVirtualOptions | undefined,
  list: Ref<HTMLElement | null>,
  groups: () => WlOptionSection<Source, Option>[]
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
    const lines: { groupIndex: number; option?: { option: Option; index: number } }[] = [];
    const optionLines: number[] = [];
    if (enabled.value) {
      groups().forEach((group, groupIndex) => {
        if (group.group !== undefined) lines.push({ groupIndex });
        for (const option of group.options) {
          optionLines[option.index] = lines.length;
          lines.push({ groupIndex, option });
        }
      });
    }
    return { lines, optionLines };
  });
  const { range, totalSize, scrollToIndex } = useWlVirtualizer({
    count: () => index.value.lines.length,
    container: () => enabled.value ? list.value : null,
    itemHeight, overscan: () => settings.value?.overscan,
    initialVisibleCount: () => Math.ceil(240 / itemHeight.value)
  });
  const visibleGroups = computed<VisibleGroup<Source, Option>[]>(() => {
    const source = groups();
    if (!enabled.value) return source.map((group, groupIndex) => ({ ...group, groupIndex, showHeading: group.group !== undefined }));
    const result: VisibleGroup<Source, Option>[] = [];
    for (const line of index.value.lines.slice(range.value.start, range.value.end)) {
      let group = result[result.length - 1];
      if (group?.groupIndex !== line.groupIndex) {
        const original = source[line.groupIndex]!;
        group = { group: original.group, label: original.label, groupIndex: line.groupIndex, showHeading: false, options: [] };
        result.push(group);
      }
      if (line.option) group.options.push(line.option);
      else group.showHeading = true;
    }
    return result;
  });
  const before = computed(() => range.value.start * itemHeight.value);
  const after = computed(() => totalSize.value - range.value.end * itemHeight.value);
  function scrollToOption(optionIndex: number): boolean {
    if (!enabled.value) return false;
    const line = index.value.optionLines[optionIndex];
    if (line !== undefined) scrollToIndex(line);
    return true;
  }
  function isRendered(optionIndex: number): boolean {
    if (!enabled.value) return true;
    const line = index.value.optionLines[optionIndex];
    return line !== undefined && line >= range.value.start && line < range.value.end;
  }
  return { enabled, visibleGroups, itemHeight, before, after, scrollToOption, isRendered };
}
