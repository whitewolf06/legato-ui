import { createWlSelectionIndex, getWlVirtualRange, toggleWlSelection } from "../../src/utils";

const rows: readonly { id: number }[] = [{ id: 1 }];
const index = createWlSelectionIndex(rows, (row) => row.id);
const present: boolean = index.has({ id: 1 });
const result: { id: number }[] = toggleWlSelection(rows, rows, (row) => row.id);
// @ts-expect-error Membership accepts a row, not a projected ID.
index.has(1);
// @ts-expect-error Item heights are measured in pixels.
getWlVirtualRange({ count: 100, offset: 0, itemHeight: "1rem", viewportHeight: 400 });
void [present, result];
