export type WlTreeKey = string | number;
/** Keys must be unique within the entire tree, including collapsed subtrees. */
export interface WlTreeNode {
    key: WlTreeKey;
    label: string;
    children?: readonly WlTreeNode[];
    disabled?: boolean;
}
export interface WlTreeNodeSlotProps {
    node: WlTreeNode;
    level: number;
    expanded: boolean;
    selected: boolean;
}
export interface WlTreeExpose {
    /** Focus the selected visible item, the last focused item, or the first enabled visible item. */
    focus: (preferSelected?: boolean) => void;
}
