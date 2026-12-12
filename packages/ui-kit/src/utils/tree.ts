import type { WlTreeNode } from "../tree-types";

export interface TreeRow<Node, Key> {
  key: Key;
  node: Node;
  parent?: Key;
  level: number;
  position: number;
  siblings: number;
  hasChildren: boolean;
}

/** Iterative preorder keeps the full index available for labels and focus restoration. */
export function indexTree<Node, Key extends PropertyKey>(
  nodes: readonly Node[], keyOf: (node: Node, index: number) => Key,
  childrenOf: (node: Node) => readonly Node[] | undefined
): Map<Key, TreeRow<Node, Key>> {
  const index = new Map<Key, TreeRow<Node, Key>>();
  const stack: { items: readonly Node[]; position: number; parent?: Key }[] = [{ items: nodes, position: 0 }];
  while (stack.length) {
    const frame = stack[stack.length - 1]!;
    if (frame.position === frame.items.length) {
      stack.pop();
      continue;
    }
    const node = frame.items[frame.position++]!;
    const key = keyOf(node, index.size);
    if (index.has(key)) continue;
    const children = childrenOf(node);
    index.set(key, {
      node, key, parent: frame.parent, level: stack.length, position: frame.position,
      siblings: frame.items.length, hasChildren: Boolean(children?.length)
    });
    if (children?.length) stack.push({ items: children, position: 0, parent: key });
  }
  return index;
}

export function visibleTreeRows<Node, Key extends PropertyKey>(
  index: ReadonlyMap<Key, TreeRow<Node, Key>>, expanded: ReadonlySet<Key>
) {
  const rows: TreeRow<Node, Key>[] = [];
  let visibleDepth = 1;
  for (const row of index.values()) {
    if (row.level > visibleDepth) continue;
    rows.push(row);
    visibleDepth = row.level + Number(expanded.has(row.key));
  }
  return rows;
}

/** Resolve row positions once per visibility change, including non-virtual trees. */
export function treePositions<Node, Key extends PropertyKey>(rows: readonly TreeRow<Node, Key>[]) {
  const positions = new Map<Key, number>();
  for (const [position, row] of rows.entries()) positions.set(row.key, position);
  return positions;
}

/** A removed branch may no longer be in the current index. Follow its previous parent chain. */
export function nearestVisibleAncestor<Node, Key extends PropertyKey>(
  key: Key, previous: readonly TreeRow<Node, Key>[], positions: ReadonlyMap<Key, number>
): Key | undefined {
  const parents = new Map<Key, Key | undefined>();
  for (const row of previous) parents.set(row.key, row.parent);
  let parent = parents.get(key);
  while (parent !== undefined && !positions.has(parent)) parent = parents.get(parent);
  return parent;
}

export function indexWlTree(nodes: readonly WlTreeNode[]) {
  return indexTree(nodes, (node) => node.key, (node) => node.children);
}
