import type { CSSProperties } from "vue";
import type { WlTableRowKey, WlTableStickySide } from "../table-types";
import { isWlDevelopment } from "./development";

export function tableWidth(value: string | number | undefined): string | undefined {
  return typeof value === "number" ? `${value}px` : value;
}

/** Report key problems once per component instance. Keep index fallback for existing applications. */
export function createTableKeyResolver(name: string) {
  const warnings = new Set<string>();
  function warn(message: string) {
    if (warnings.has(message)) return;
    warnings.add(message);
    console.warn(`${name}: ${message}`);
  }
  return function resolve<Row extends object>(rowKey: WlTableRowKey<Row> | undefined, interactive: boolean) {
    const seen = isWlDevelopment() ? new Set<PropertyKey>() : undefined;
    if (seen && interactive && rowKey === undefined) warn("provide rowKey to preserve row selection and expansion when rows are reordered or removed.");
    return (row: Row, index: number) => {
      const value = tableRowKey(rowKey, row, index);
      const key = isTableKey(value) ? value : index;
      if (seen) {
        if (!isTableKey(value)) warn("rowKey must resolve to a string, number or symbol; using the row index for invalid keys.");
        if (seen.has(key)) warn("duplicate rowKey. Each row needs a unique key.");
        seen.add(key);
      }
      return key;
    };
  };
}

/** Explicit widths make offsets predictable in both normal and virtual tables. */
export function tableStickyStyles<Column extends { key: string }>(
  columns: readonly Column[], sideOf: (column: Column) => WlTableStickySide | undefined,
  widthOf: (column: Column) => string | number | undefined, startGap = "0px"
): Map<string, CSSProperties> {
  const styles = new Map<string, CSSProperties>();
  let start = startGap;
  let end = "0px";
  for (const column of columns) {
    if (sideOf(column) !== "start") continue;
    styles.set(column.key, { insetInlineStart: start });
    start = `calc(${start} + ${tableWidth(widthOf(column)) ?? "10rem"})`;
  }
  for (const column of [...columns].reverse()) {
    if (sideOf(column) !== "end") continue;
    styles.set(column.key, { insetInlineEnd: end });
    end = `calc(${end} + ${tableWidth(widthOf(column)) ?? "10rem"})`;
  }
  return styles;
}

export function tableRowKey<Row extends object>(rowKey: WlTableRowKey<Row> | undefined, row: Row, index: number): unknown {
  if (typeof rowKey === "function") return rowKey(row, index);
  return rowKey === undefined ? index : row[rowKey];
}

export function isTableKey(key: unknown): key is PropertyKey {
  return typeof key === "string" || typeof key === "number" || typeof key === "symbol";
}

const interactive = "button, a[href], input, select, textarea, summary, label, [contenteditable]:not([contenteditable=false]), [role='button'], [role='link'], [role='combobox'], [role='checkbox'], [role='switch'], [role='radio'], [tabindex]:not([tabindex='-1'])";

export function isTableControlClick(event: MouseEvent): boolean {
  return event.composedPath().some((node) => node !== event.currentTarget && node instanceof Element
    && event.currentTarget instanceof Element && event.currentTarget.contains(node) && node.matches(interactive));
}
