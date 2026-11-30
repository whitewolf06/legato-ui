import { WlPt } from "../pt-types.js";
import { WlStepItem } from "../types.js";
import { WlStepperActionsSlotProps, WlStepperPanelSlotProps } from "../workflow-types.js";
type __VLS_Props = {
    /** Ordered step descriptors. */
    items: readonly WlStepItem[];
    /** Allow activating a step directly through the step list. */
    clickable?: boolean;
    /** Direction of the step list and its arrow-key navigation. */
    orientation?: "horizontal" | "vertical";
    /** Allow the default Back action. */
    canGoBack?: boolean;
    /** Allow the default Next action. Applications own validation. */
    canGoNext?: boolean;
    /** Attributes for the wrapper, steps, panel and actions. */
    pt?: WlPt<"stepper">;
};
type __VLS_Slots = {
    /** Current panel content. */
    default?(props: WlStepperPanelSlotProps): unknown;
    /** Replace the built-in transitions with application actions. */
    actions?(props: WlStepperActionsSlotProps): unknown;
};
type __VLS_ModelProps = {
    "current"?: number;
};
type __VLS_PublicProps = __VLS_Props & __VLS_ModelProps;
declare const __VLS_base: import('vue').DefineComponent<__VLS_WithDefaults<__VLS_TypePropsToOption<__VLS_PublicProps>, {
    orientation: string;
    canGoBack: boolean;
    canGoNext: boolean;
}>, unknown, unknown, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    "update:current": (value: number) => void;
}, string, import('vue').PublicProps, Readonly<import('vue').ExtractPropTypes<__VLS_WithDefaults<__VLS_TypePropsToOption<__VLS_PublicProps>, {
    orientation: string;
    canGoBack: boolean;
    canGoNext: boolean;
}>>> & {
    "onUpdate:current"?: ((value: number) => any) | undefined;
}, {
    orientation: "horizontal" | "vertical";
    canGoBack: boolean;
    canGoNext: boolean;
}, {}>;
declare const __VLS_export: __VLS_WithSlots<typeof __VLS_base, __VLS_Slots>;
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_TypePropsToOption<T> = {
    [K in keyof T & string]-?: {} extends Pick<T, K> ? {
        type: import('vue').PropType<Required<T>[K]>;
    } : {
        type: import('vue').PropType<T[K]>;
        required: true;
    };
};
type __VLS_WithDefaults<P, D> = {
    [K in keyof P & string]: K extends keyof D ? __VLS_PrettifyLocal<P[K] & {
        default: D[K];
    }> : P[K];
};
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};
type __VLS_PrettifyLocal<T> = (T extends any ? {
    [K in keyof T]: T[K];
} : {
    [K in keyof T as K]: T[K];
}) & {};
