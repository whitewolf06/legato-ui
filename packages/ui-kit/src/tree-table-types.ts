import type { WlTableCellSlotProps, WlTableColumn, WlTableFieldKey, WlTableRow } from "./table-types";

export type WlTreeTableChildren<Row extends object>
  = | { [K in keyof Row]-?: NonNullable<Row[K]> extends readonly Row[] ? K : never }[keyof Row]
    | ((row: Row) => readonly Row[] | undefined);

export type WlTreeTableColumn<Row extends object = WlTableRow> = Omit<WlTableColumn<Row>, "sortable" | "sticky" | "kind" | "key">
  & ({ key: WlTableFieldKey<Row>; kind?: "field" } | { key: string; kind: "virtual" });

/* A dynamic virtual column accepts unknown data. Named field slots below narrow that value. */
type DynamicCell<Row extends object> = { render(props: WlTableCellSlotProps<Row, string>): unknown }["render"];

export type WlTreeTableSlots<Row extends object = WlTableRow> = {
  /** Custom disclosure indicator inside the labelled button. */
  expansion?: (props: { row: Row; expanded: boolean; level: number }) => unknown;
  /** Empty body content. */
  empty?: () => unknown;
  /** Loading message. */
  loading?: () => unknown;
  [name: `cell-${string}`]: DynamicCell<Row> | undefined;
} & {
  [Key in WlTableFieldKey<Row> as `cell-${Key}`]?: (props: WlTableCellSlotProps<Row, Key>) => unknown;
};
