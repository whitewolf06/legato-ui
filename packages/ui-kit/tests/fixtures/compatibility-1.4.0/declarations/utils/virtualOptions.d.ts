import { Ref } from 'vue';
import { WlVirtualOptions } from "../selection-types.js";
import { WlOptionSection } from "./optionGroups.js";
interface VisibleGroup<Source, Option> extends WlOptionSection<Source, Option> {
    groupIndex: number;
    showHeading: boolean;
}
export declare function useVirtualOptions<Source, Option>(virtual: () => WlVirtualOptions | undefined, list: Ref<HTMLElement | null>, groups: () => WlOptionSection<Source, Option>[]): {
    enabled: import('vue').ComputedRef<boolean>;
    visibleGroups: import('vue').ComputedRef<VisibleGroup<Source, Option>[]>;
    itemHeight: import('vue').ComputedRef<number>;
    before: import('vue').ComputedRef<number>;
    after: import('vue').ComputedRef<number>;
    scrollToOption: (optionIndex: number) => boolean;
    isRendered: (optionIndex: number) => boolean;
};
export {};
