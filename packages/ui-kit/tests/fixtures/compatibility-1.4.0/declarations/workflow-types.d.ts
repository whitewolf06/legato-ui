import { WlStepItem } from "./types.js";
/** Destination handled by the native link or WlConfig router adapter. */
export interface WlNavigationMenuLink {
    key: string | number;
    label: string;
    href?: string;
    to?: unknown;
    active?: boolean;
    disabled?: boolean;
    external?: boolean;
}
/** One disclosure level containing destination links. */
export interface WlNavigationMenuGroup {
    key: string | number;
    label: string;
    children: readonly WlNavigationMenuLink[];
}
export type WlNavigationMenuItem = WlNavigationMenuLink | WlNavigationMenuGroup;
export interface WlStepperPanelSlotProps {
    item: WlStepItem;
    index: number;
}
export interface WlStepperActionsSlotProps {
    canGoBack: boolean;
    canGoNext: boolean;
    back: () => void;
    next: () => void;
}
