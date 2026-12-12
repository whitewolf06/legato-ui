const negativeZero = Symbol("negative zero");

// Set treats +0 and -0 as equal. Option selection has always used Object.is.
function identity(value: unknown): unknown {
  return Object.is(value, -0) ? negativeZero : value;
}

export interface WlSelectionIndex<T> {
  readonly size: number;
  has(value: T): boolean;
}

/**
 * Snapshot a selection for repeated membership checks, optionally comparing by key.
 * @example
 * const chosen = createWlSelectionIndex([{ id: 4 }], row => row.id);
 * chosen.has({ id: 4 }); // true
 */
export function createWlSelectionIndex<T>(
  values: readonly T[], keyOf: (value: T) => unknown = (value) => value
): WlSelectionIndex<T> {
  const keys = new Set<unknown>();
  for (const value of values) keys.add(identity(keyOf(value)));
  return { size: keys.size, has: (value) => keys.has(identity(keyOf(value))) };
}

/** Keep the first occurrence of each key, in input order. */
export function uniqueSelection<T>(values: readonly T[], keyOf: (value: T) => unknown): T[] {
  const seen = new Set<unknown>();
  return values.filter((value) => {
    const key = identity(keyOf(value));
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/**
 * Remove the entire group if already selected. Otherwise append only missing values.
 * @example
 * toggleWlSelection([1, 3], [2, 3]); // [1, 3, 2]
 * toggleWlSelection([1, 3, 2], [2, 3]); // [1]
 */
export function toggleWlSelection<T>(
  selected: readonly T[], group: readonly T[], keyOf: (value: T) => unknown = (value) => value
): T[] {
  const current = createWlSelectionIndex(selected, keyOf);
  const missing = uniqueSelection(group, keyOf).filter((value) => !current.has(value));
  if (missing.length) return [...selected, ...missing];
  const removed = createWlSelectionIndex(group, keyOf);
  return selected.filter((value) => !removed.has(value));
}
