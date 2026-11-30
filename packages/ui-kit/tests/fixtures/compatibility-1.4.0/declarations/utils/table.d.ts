import { CSSProperties } from 'vue';
import { WlTableRowKey, WlTableStickySide } from "../table-types.js";
export declare function tableWidth(value: string | number | undefined): string | undefined;
/** Explicit widths make offsets predictable in both normal and virtual tables. */
export declare function tableStickyStyles<Column extends {
    key: string;
}>(columns: readonly Column[], sideOf: (column: Column) => WlTableStickySide | undefined, widthOf: (column: Column) => string | number | undefined, startGap?: string): Map<string, CSSProperties>;
export declare function tableRowKey<Row extends object>(rowKey: WlTableRowKey<Row> | undefined, row: Row, index: number): unknown;
export declare function isTableKey(key: unknown): key is PropertyKey;
export declare function isTableControlClick(event: MouseEvent): boolean;
