import { WlTreeKey, WlTreeNode } from "../tree-types.js";
interface WlTreeRow {
    node: WlTreeNode;
    parent?: WlTreeKey;
    level: number;
    position: number;
    siblings: number;
}
/** Index all descendants, so a saved selection can display its label in a closed branch. */
export declare function indexWlTree(nodes: readonly WlTreeNode[]): Map<WlTreeKey, WlTreeRow>;
export {};
