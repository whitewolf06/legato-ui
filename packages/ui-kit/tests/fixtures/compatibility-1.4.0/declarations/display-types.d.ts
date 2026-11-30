import { WlAvatarPresence } from "./types.js";
export interface WlDescriptionItem {
    key: string | number;
    label: string;
    value?: string | number;
}
export interface WlAvatarGroupItem {
    key: string | number;
    name: string;
    image?: string;
    label?: string;
    presence?: WlAvatarPresence;
}
export interface WlTimelineItem {
    key: string | number;
    title: string;
    description?: string;
    datetime?: string;
    dateLabel?: string;
}
