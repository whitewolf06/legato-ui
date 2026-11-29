import type { WlDataTable, WlDataTableColumn, WlVirtualList, WlVirtualOptions } from "../../src";
import type { WlVirtualizerOptions } from "../../src/composables";

interface RecordRow { id: number; title: string }
type ListProps = Parameters<typeof WlVirtualList<RecordRow>>[0];
type TableProps = Parameters<typeof WlDataTable<RecordRow>>[0];

export function checkVirtualCollectionTypes() {
  const items: readonly RecordRow[] = [{ id: 2, title: "Docs" }];
  const list: ListProps = { items, itemHeight: 36, itemKey: (item) => item.id, role: "list" };
  const columns: WlDataTableColumn<RecordRow>[] = [{ key: "id", label: "ID", pinned: "start", width: 100 }];
  const table: TableProps = { value: items, columns, rowKey: "id", sort: [{ key: "id", direction: "desc" }], expanded: [2], columnWidths: { id: 160 } };
  const options: WlVirtualOptions = { itemHeight: 32, overscan: 4 };
  const virtualizer: WlVirtualizerOptions = { count: () => items.length, itemHeight: 32, container: () => null, overscan: () => undefined };
  // @ts-expect-error An item key must resolve to a primitive property key.
  const invalidList: ListProps = { items, itemHeight: 36, itemKey: (item) => item };
  // @ts-expect-error A non-virtual column must name a field on the row.
  const invalidTable: TableProps = { value: items, columns: [{ key: "titel", label: "Title" }] };
  return { list, table, options, virtualizer, invalidList, invalidTable };
}
