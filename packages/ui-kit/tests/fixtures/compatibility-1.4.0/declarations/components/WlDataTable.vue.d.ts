import { WlVirtualScrollOptions } from "../composables/useWlVirtualizer.js";
import { WlNoModelModifiers } from "../model-types.js";
import { WlPt } from "../pt-types.js";
import { WlDataTableColumn, WlDataTableSlots, WlDataTableSort, WlDataTableSortFn, WlTableRow, WlTableRowClick, WlTableRowKey, WlTableSelectionMode } from "../table-types.js";
import { WlDensity } from "../types.js";
declare const __VLS_export: <Row extends object = WlTableRow>(__VLS_props: NonNullable<Awaited<typeof __VLS_setup>>["props"], __VLS_ctx?: __VLS_PrettifyLocal<Pick<NonNullable<Awaited<typeof __VLS_setup>>, "attrs" | "emit" | "slots">>, __VLS_exposed?: NonNullable<Awaited<typeof __VLS_setup>>["expose"], __VLS_setup?: Promise<{
    props: import('vue').PublicProps & __VLS_PrettifyLocal<({
        /** All rows available to this table. Fetching and paging belong to the application. */
        value: readonly Row[];
        /** Typed field and virtual columns. */
        columns: readonly WlDataTableColumn<NoInfer<Row>>[];
        /** Field or callback returning the stable key of each row. */
        rowKey?: WlTableRowKey<NoInfer<Row>>;
        /** Accessible name of the table. */
        ariaLabel?: string;
        /** Caption associated with the table. */
        caption?: string;
        /** Loading state supplied by the application. */
        loading?: boolean;
        /** Text shown when there are no rows. */
        emptyMessage?: string;
        /** Selection behavior. The model stores row keys in both modes. */
        selectionMode?: WlTableSelectionMode;
        /** Keep multiple sort entries in priority order. */
        multiSort?: boolean;
        /** Optional local sorting callback. Otherwise rows render in supplied order. */
        sortFn?: WlDataTableSortFn<NoInfer<Row>>;
        /** Let users resize columns using a pointer or keyboard. */
        resizableColumns?: boolean;
        /** Render fixed-height data rows and separate fixed-height detail rows. */
        virtual?: boolean | {
            rowHeight?: number;
            overscan?: number;
        };
        /** Scroll viewport height in pixels or as a CSS length. Virtual tables default to 360px. */
        height?: string | number;
        /** Keep column headers at the top of the scroll area. Always on for virtual tables. */
        stickyHeader?: boolean;
        /** Cell padding density. */
        density?: WlDensity;
        /** Alternate the background of data rows. */
        striped?: boolean;
        /** Attributes of internal Legato UI elements. */
        pt?: WlPt<"dataTable">;
        sortModifiers?: WlNoModelModifiers;
        selectionModifiers?: WlNoModelModifiers;
        expandedModifiers?: WlNoModelModifiers;
        hiddenColumnsModifiers?: WlNoModelModifiers;
        columnWidthsModifiers?: WlNoModelModifiers;
    } & {
        /** Active sort entries. Paired with update:sort. */
        sort?: WlDataTableSort;
        sortModifiers?: Partial<Record<never, true>>;
        /** Stable selected row keys. Paired with update:selection. */
        selection?: PropertyKey[];
        selectionModifiers?: Partial<Record<never, true>>;
        /** Stable expanded row keys. Paired with update:expanded. */
        expanded?: PropertyKey[];
        expandedModifiers?: Partial<Record<never, true>>;
        /** Hidden column keys. Paired with update:hiddenColumns. */
        hiddenColumns?: string[];
        hiddenColumnsModifiers?: Partial<Record<never, true>>;
        /** Column widths in pixels, keyed by column. Paired with update:columnWidths. */
        columnWidths?: Record<string, number>;
        columnWidthsModifiers?: Partial<Record<never, true>>;
    }) & {
        onRowClick?: ((detail: WlTableRowClick<Row>) => any) | undefined;
        "onUpdate:sort"?: ((value: WlDataTableSort) => any) | undefined;
        "onUpdate:selection"?: ((value: PropertyKey[]) => any) | undefined;
        "onUpdate:expanded"?: ((value: PropertyKey[]) => any) | undefined;
        "onUpdate:hiddenColumns"?: ((value: string[]) => any) | undefined;
        "onUpdate:columnWidths"?: ((value: Record<string, number>) => any) | undefined;
    }> & (typeof globalThis extends {
        __VLS_PROPS_FALLBACK: infer P;
    } ? P : {});
    expose: (exposed: import('vue').ShallowUnwrapRef<{
        scrollToRow(index: number, options?: WlVirtualScrollOptions): void;
    }>) => void;
    attrs: any;
    slots: WlDataTableSlots<Row>;
    emit: ((evt: "rowClick", detail: WlTableRowClick<Row>) => void) & (((event: "update:sort", value: WlDataTableSort) => void) & ((event: "update:selection", value: PropertyKey[]) => void) & ((event: "update:expanded", value: PropertyKey[]) => void) & ((event: "update:hiddenColumns", value: string[]) => void) & ((event: "update:columnWidths", value: Record<string, number>) => void));
}>) => import('vue').VNode & {
    __ctx?: NonNullable<Awaited<typeof __VLS_setup>>;
};
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_PrettifyLocal<T> = (T extends any ? {
    [K in keyof T]: T[K];
} : {
    [K in keyof T as K]: T[K];
}) & {};
