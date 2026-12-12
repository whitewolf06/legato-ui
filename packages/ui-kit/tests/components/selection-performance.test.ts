import { expect, it } from "vitest";
import { createApp, h, nextTick, ref, version } from "vue";
import { WlMultiSelect } from "../../src";

// CI verifies the parent model and bounded DOM. Only the opt-in benchmark repeats timings.
const benchmark = process.env.WL_SELECTION_BENCH === "1";
it("selects all virtual options through the parent model without rendering the whole list", async () => {
  async function measure(count: number) {
    const options = Array.from({ length: count }, (_, id) => ({ id, label: String(id) }));
    const selected = ref<number[]>([]);
    const root = document.body.appendChild(document.createElement("div"));
    const app = createApp({
      render: () => h(WlMultiSelect<(typeof options)[number], "id">, {
        options, modelValue: selected.value, optionLabel: "label", optionValue: "id",
        "onUpdate:modelValue": (values: number[]) => { selected.value = values; },
        showSelectAll: true, maxSelectedLabels: 3, virtual: true, motion: false, "aria-label": "Items"
      })
    });
    try {
      app.mount(root);
      root.querySelector<HTMLElement>('[role="combobox"]')!.click();
      await nextTick();
      await nextTick();
      const box = document.querySelector<HTMLInputElement>('input[type="checkbox"]')!;
      const start = performance.now();
      box.click();
      await nextTick();
      await nextTick();
      const elapsed = performance.now() - start;
      expect(selected.value).toHaveLength(count);
      const rendered = document.querySelectorAll('[role="option"]').length;
      expect(rendered).toBeGreaterThan(0);
      expect(rendered).toBeLessThan(30);
      return elapsed;
    } finally {
      app.unmount();
      root.remove();
    }
  }
  if (!benchmark) {
    await measure(10_000);
    return;
  }
  await measure(100);
  await measure(500);
  for (const count of [1000, 2000, 4000, 10000]) {
    const times = [await measure(count), await measure(count), await measure(count)];
    process.stdout.write(["Vue", version, count, "median (ms)", times.sort((a, b) => a - b)[1]!.toFixed(2)].join(" ") + "\n");
  }
}, benchmark ? 600_000 : 10_000);
