# Stacked table rows

Use `responsive="stack"` on a `WlTable` with typed columns when its panel can become too narrow to fit all fields. Each row keeps its original cells. The column label appears above each value, so a long title and the controls in its slot can use the full row width.

```vue
<script setup lang="ts">
import { ref } from "vue";
import { WlTable, type WlTableColumn } from "legato-ui";

interface Task { id: number; title: string; hours: number }
const rows: Task[] = [{ id: 1, title: "Review the draft", hours: 3 }];
const columns = [
  { key: "title", label: "Task" },
  { key: "hours", label: "Hours", numeric: true }
] as const satisfies readonly WlTableColumn<Task>[];
const selected = ref<PropertyKey[]>([]);
</script>

<template>
  <WlTable
    v-model:selection="selected"
    caption="Tasks"
    :value="rows"
    :columns="columns"
    row-key="id"
    selection-mode="multiple"
    responsive="stack"
    :stack-breakpoint="480"
  >
    <template #cell-hours="{ value }">{{ value.toFixed(1) }}</template>
  </WlTable>
</template>
```

The breakpoint is inclusive and defaults to 640 CSS pixels. The component observes its own content width after mounting. A split panel can therefore switch layouts while the viewport stays the same. Server rendering and browsers without `ResizeObserver` use the regular table layout. Omitting `responsive` keeps that layout at every width. Custom markup passed to the default slot stays under application control.

Keep `column.label` meaningful even when using a custom header. The visible cell label is hidden from assistive technology because the column header already names the field. Sort buttons, custom header slots and select-all remain in the header. Column widths, alignment and sticky offsets resume when space returns. Resizing preserves focused controls, selection, expanded rows and the state of cell slots.

Choose a breakpoint that leaves room for the widest regular layout. Make custom cell content flexible and provide an accessible scroll region for content that requires a fixed minimum width.
