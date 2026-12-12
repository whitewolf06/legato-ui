import type { WlOptionSection } from "./optionGroups";

export interface VisibleGroup<Source, Option> extends WlOptionSection<Source, Option> {
  groupIndex: number;
  showHeading: boolean;
}

interface OptionLine<Option> {
  groupIndex: number;
  option?: { option: Option; index: number };
}

interface WindowRange {
  start: number;
  end: number;
}

/** A heading occupies a row but is never a keyboard navigation target. */
export function indexOptionLines<Source, Option>(groups: readonly WlOptionSection<Source, Option>[]) {
  const lines: OptionLine<Option>[] = [];
  const optionLines: number[] = [];
  groups.forEach((group, groupIndex) => {
    if (group.group !== undefined) lines.push({ groupIndex });
    for (const option of group.options) {
      optionLines[option.index] = lines.length;
      lines.push({ groupIndex, option });
    }
  });
  return { lines, optionLines };
}

export function flatOptionWindow<Source, Option>(
  items: readonly Option[], range: WindowRange
): VisibleGroup<Source, Option>[] {
  const options = items.slice(range.start, range.end).map((option, i) => ({ option, index: range.start + i }));
  return options.length ? [{ group: undefined, label: "", groupIndex: 0, showHeading: false, options }] : [];
}

export function groupedOptionWindow<Source, Option>(
  groups: readonly WlOptionSection<Source, Option>[], lines: readonly OptionLine<Option>[], range: WindowRange
): VisibleGroup<Source, Option>[] {
  const result: VisibleGroup<Source, Option>[] = [];
  for (let i = range.start; i < range.end; i++) {
    const { groupIndex, option } = lines[i]!;
    let group = result[result.length - 1];
    if (group?.groupIndex !== groupIndex) {
      const source = groups[groupIndex]!;
      group = { group: source.group, label: source.label, groupIndex, showHeading: false, options: [] };
      result.push(group);
    }
    if (option) group.options.push(option);
    else group.showHeading = true;
  }
  return result;
}
