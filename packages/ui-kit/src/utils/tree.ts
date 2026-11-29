import type { WlTreeKey, WlTreeNode } from "../tree-types";

interface WlTreeRow {
  node: WlTreeNode;
  parent?: WlTreeKey;
  level: number;
  position: number;
  siblings: number;
}

/** Index all descendants, so a saved selection can display its label in a closed branch. */
export function indexWlTree(nodes: readonly WlTreeNode[]): Map<WlTreeKey, WlTreeRow> {
  const index = new Map<WlTreeKey, WlTreeRow>();
  function visit(items: readonly WlTreeNode[], level: number, parent?: WlTreeKey): void {
    items.forEach((node, position) => {
      if (index.has(node.key)) return;
      index.set(node.key, { node, parent, level, position: position + 1, siblings: items.length });
      if (node.children?.length) visit(node.children, level + 1, node.key);
    });
  }
  visit(nodes, 1);
  return index;
}
