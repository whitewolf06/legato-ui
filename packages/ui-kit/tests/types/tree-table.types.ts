import type { WlTreeTableChildren, WlTreeTableColumn, WlTreeTableSlots } from "../../src";
import { type WlTreeTable } from "../../src";
interface FileRow { id: number; title: string; nested?: readonly FileRow[] }
const slots: WlTreeTableSlots<FileRow> = {
  "cell-title": ({ row, value }) => row.id + value.toUpperCase()
};
const cols: WlTreeTableColumn<FileRow>[] = [{ key: "title", label: "Name" }];
const child: WlTreeTableChildren<FileRow> = "nested";
// @ts-expect-error Every tree row needs a stable key.
const missing: Parameters<typeof WlTreeTable<FileRow>>[0] = { value: [], columns: cols };
// @ts-expect-error A text field cannot hold child rows.
const invalidChildren: WlTreeTableChildren<FileRow> = "title";
// @ts-expect-error Unknown fields must be declared virtual.
const invalidColumn: WlTreeTableColumn<FileRow> = { key: "unknown", label: "Unknown" };
void [slots, child, missing, invalidChildren, invalidColumn];
