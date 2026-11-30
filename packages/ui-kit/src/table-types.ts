/** Legacy dictionary row; interface rows are supported directly by WlTable<Row>. */
export type WlTableRow = Record<string, unknown>;

/** Only string keys are addressable through the existing columns/cell-* API. */
export type WlTableFieldKey<Row extends object = WlTableRow> = Extract<keyof Row, string>;

export type WlTableRowKey<Row extends object = WlTableRow> = keyof Row | ((row: Row, index: number) => PropertyKey);
export type WlTableSortDirection = "asc" | "desc";
export interface WlTableSort {
  key: string;
  direction: WlTableSortDirection;
}
/** Sorting data is opt-in; the default controlled model also supports server sorting. */
export type WlTableSortFn<Row extends object = WlTableRow> = (rows: readonly Row[], sort: WlTableSort) => readonly Row[];
export type WlTableClass = string | Record<string, boolean> | readonly WlTableClass[] | false | null | undefined;
export type WlTableRowClass<Row extends object = WlTableRow> = WlTableClass | ((row: Row, index: number) => WlTableClass);
export type WlTableSelectionMode = "single" | "multiple";
export type WlTableStickySide = "start" | "end";

export interface WlTableRowClick<Row extends object = WlTableRow> {
  row: Row;
  index: number;
  key: PropertyKey;
  event: MouseEvent;
}

export interface WlTableExpansionSlotProps<Row extends object = WlTableRow> {
  row: Row;
  rowIndex: number;
  rowKey: PropertyKey;
}

export interface WlTableFieldColumn<Row extends object = WlTableRow> {
  key: WlTableFieldKey<Row>;
  label: string;
  kind?: "field";
  numeric?: boolean;
  width?: string | number;
  align?: "start" | "center" | "end";
  sortable?: boolean;
  sticky?: WlTableStickySide;
}

/** Virtual keys must be marked explicitly; they cannot disguise misspelled fields. */
export interface WlTableVirtualColumn<Key extends string = string> {
  key: Key;
  label: string;
  kind: "virtual";
  numeric?: boolean;
  width?: string | number;
  align?: "start" | "center" | "end";
  sortable?: boolean;
  sticky?: WlTableStickySide;
}

/** Dictionary rows preserve broad string fields; interface rows check actual keys. */
export type WlTableColumn<Row extends object = WlTableRow, VirtualKey extends string = string>
  = WlTableFieldColumn<Row> | WlTableVirtualColumn<VirtualKey>;

export interface WlTableCellSlotProps<Row extends object = WlTableRow, Key extends string = WlTableFieldKey<Row>> {
  row: Row;
  value: Key extends keyof Row ? Row[Key] : unknown;
  /** Additional render context; optional to retain existing scope-object assignments. */
  rowIndex?: number;
  rowKey?: PropertyKey;
  selected?: boolean;
}

export interface WlTableHeaderSlotProps<Row extends object = WlTableRow, Key extends string = string> {
  column: WlTableColumn<Row> & { key: Key };
  sort: WlTableSort | null;
  direction: WlTableSortDirection | null;
}

/** Known field slots retain precise values; arbitrary virtual slots require narrowing. */
export type WlTableSlots<Row extends object = WlTableRow> = {
  /** Additional content rendered by the table's default outlet. */
  default?: (props: {}) => unknown;
  /** Replacement content for a table with no rows. */
  empty?: (props: {}) => unknown;
  /** Replacement content while loading is active. */
  loading?: (props: {}) => unknown;
  /** Custom accessible table caption. */
  caption?: (props: {}) => unknown;
  /** Content of an expanded row. */
  expansion?: (props: WlTableExpansionSlotProps<Row>) => unknown;
  /** Table footer rows and cells. */
  footer?: (props: {}) => unknown;
  /** Virtual cell content; narrow unknown values for non-field column keys. */
  [name: `cell-${string}`]: ((props: WlTableCellSlotProps<Row, string>) => unknown) | undefined;
  /** Custom column heading with the column and current sort state. */
  [name: `header-${string}`]: ((props: WlTableHeaderSlotProps<Row>) => unknown) | undefined;
} & {
  /** Cells for known row fields preserve the corresponding field value type. */
  [Key in WlTableFieldKey<Row> as `cell-${Key}`]?: (props: WlTableCellSlotProps<Row, Key>) => unknown;
} & {
  /** Column headings for known row fields preserve their key domain. */
  [Key in WlTableFieldKey<Row> as `header-${Key}`]?: (props: WlTableHeaderSlotProps<Row, Key>) => unknown;
};

export type WlDataTableSort = WlTableSort | readonly WlTableSort[] | null;
export type WlDataTableSortFn<Row extends object = WlTableRow> = (rows: readonly Row[], sort: NonNullable<WlDataTableSort>) => readonly Row[];
export type WlDataTableColumn<Row extends object = WlTableRow, VirtualKey extends string = string>
  = WlTableColumn<Row, VirtualKey> & { pinned?: WlTableStickySide };

export type WlDataTableSlots<Row extends object = WlTableRow> = {
  /** Replacement content for a table with no rows. */
  empty?: WlTableSlots<Row>["empty"];
  /** Replacement content while loading is active. */
  loading?: WlTableSlots<Row>["loading"];
  /** Content of an expanded row. */
  expansion?: WlTableSlots<Row>["expansion"];
  /** Footer content spanning all columns. */
  footer?: WlTableSlots<Row>["footer"];
  /** Custom accessible table caption. */
  caption?: WlTableSlots<Row>["caption"];
  /** Filters and actions above the table. */
  toolbar?: (props: {}) => unknown;
  /** Bulk actions for the selected rows. */
  "selection-bar"?: (props: { selectedKeys: readonly PropertyKey[]; clear: () => void }) => unknown;
  /** Content of a virtual column cell. Narrow unknown values for keys without a row field. */
  [name: `cell-${string}`]: ((props: WlTableCellSlotProps<Row, string>) => unknown) | undefined;
  /** Custom column heading with the column and current sort state. */
  [name: `header-${string}`]: ((props: WlDataTableHeaderSlotProps<Row>) => unknown) | undefined;
} & {
  /** Cells for known row fields preserve the corresponding field value type. */
  [Key in WlTableFieldKey<Row> as `cell-${Key}`]?: (props: WlTableCellSlotProps<Row, Key>) => unknown;
} & {
  /** Column headings for known row fields preserve their key domain. */
  [Key in WlTableFieldKey<Row> as `header-${Key}`]?: (props: WlDataTableHeaderSlotProps<Row, Key>) => unknown;
};

export interface WlDataTableHeaderSlotProps<Row extends object = WlTableRow, Key extends string = string> {
  column: WlDataTableColumn<Row> & { key: Key };
  sort: WlDataTableSort;
  direction: WlTableSortDirection | null;
}
