import type { WlOptionGroupChildrenResolver, WlOptionLabel, WlOptionLeaf } from "../selection-types";
import { optionLabel } from "./options";

export interface WlOptionSection<TSource, TOption> {
  group: TSource | undefined;
  label: string;
  options: { option: TOption; index: number }[];
}

/** Group wrappers retain their options when preceding groups are filtered or reordered. */
export function createOptionGroupKey(): (group: unknown, index: number) => PropertyKey {
  const identities = new WeakMap<object, number>();
  let next = 0;
  return (group, index) => {
    if (group !== null && (typeof group === "object" || typeof group === "function")) {
      let key = identities.get(group);
      if (key === undefined) {
        key = next++;
        identities.set(group, key);
      }
      return key;
    }
    return group === undefined ? `flat:${index}` : `${typeof group}:${String(group)}`;
  };
}

/** Keep original references for unfiltered flat lists. Index group children in display order. */
export function prepareOptions<Source, Children extends WlOptionGroupChildrenResolver<Source> | undefined>(
  sources: readonly Source[], children: Children, groupLabel: WlOptionLabel<Source> | undefined,
  label: WlOptionLabel<WlOptionLeaf<Source, Children>> | undefined, query: string
) {
  type Option = WlOptionLeaf<Source, Children>;
  const needle = query.toLocaleLowerCase();
  const matches = (item: Option) => optionLabel(item, label).toLocaleLowerCase().includes(needle);
  if (children === undefined) {
    // Without a children resolver, the source and leaf types coincide.
    const flat = sources as readonly Option[];
    return { options: needle ? flat.filter(matches) : flat, groups: undefined };
  }
  const options: Option[] = [];
  const groups: WlOptionSection<Source, Option>[] = [];
  for (const group of sources) {
    const items = typeof children === "function"
      ? children(group)
      : group && typeof group === "object" ? (group as Record<string, unknown>)[String(children)] : undefined;
    if (!Array.isArray(items)) continue;
    const entries: { option: Option; index: number }[] = [];
    for (const option of items as Option[]) {
      if (needle && !matches(option)) continue;
      entries.push({ option, index: options.length });
      options.push(option);
    }
    if (entries.length) groups.push({ group, label: optionLabel(group, groupLabel), options: entries });
  }
  return { options, groups };
}
