import { WlPt } from "../pt-types.js";
import { WlButtonVariant, WlSize } from "../types.js";
type __VLS_Props = {
    /** Plain text sent to the browser clipboard after user activation. */
    text: string;
    /** Visible button label and fallback accessible name. */
    label?: string;
    /** Accessible action name, particularly for icon-only use. */
    ariaLabel?: string;
    /** Show only the icon. */
    iconOnly?: boolean;
    /** Visual treatment of the button. */
    variant?: WlButtonVariant;
    /** Size of the button. */
    size?: WlSize;
    /** Prevent activation. */
    disabled?: boolean;
    /** Attributes for the wrapper, native button and live status. */
    pt?: WlPt<"copyButton">;
};
type __VLS_Slots = {
    /** Replace button text. Receives the current copy feedback state. */
    default?(props: {
        copied: boolean;
    }): unknown;
};
declare const __VLS_base: import('vue').DefineComponent<__VLS_WithDefaults<__VLS_TypePropsToOption<__VLS_Props>, {
    variant: string;
    size: string;
}>, unknown, unknown, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    copied: (text: string) => void;
    error: (text: string) => void;
}, string, import('vue').PublicProps, Readonly<import('vue').ExtractPropTypes<__VLS_WithDefaults<__VLS_TypePropsToOption<__VLS_Props>, {
    variant: string;
    size: string;
}>>> & {
    onError?: ((text: string) => any) | undefined;
    onCopied?: ((text: string) => any) | undefined;
}, {
    size: WlSize;
    variant: WlButtonVariant;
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
