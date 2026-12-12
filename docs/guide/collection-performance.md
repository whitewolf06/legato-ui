# Measuring selection and scrolling

A bounded DOM limits painting and layout. Selecting every option still touches the whole eligible collection. We measured these two costs separately in WlMultiSelect.

## What changed

On the baseline, deduplication scanned previously visited values, then every option scanned the selected array. The replacement uses a set for first occurrences and a membership index. The Vue adapter unwraps individual keys while continuing to observe the array. A bulk update scans the eligible values and the model in O(n + m) expected time, using O(n + m) temporary space. A reactive model change rebuilds the selection index. A scroll does not.

A flat options list slices the half-open window directly. Groups need an extra projection for headings. Table detail lines are only allocated for expanded data. The tree keeps one preorder index for every row, including collapsed descendants, and derives visible rows from expanded keys. Toggling a branch still traverses that index. Only rendering is windowed.

## Local diagnostic

Node 22.14.0, Windows, jsdom, same Vitest harness, baseline commit [0a21a4e](https://github.com/whitewolf06/legato-ui/commit/0a21a4ed023f093d19555c0981b952cde18fa808) and the collection change. Values in milliseconds are medians of three fresh mounts per size after warm-ups at 100 and 500. The measured interval starts at a click on the header checkbox and ends after two Vue ticks. The parent owns a reactive ID array. The list uses virtual mode, no motion, and at most three visible selected labels. Each run checks the selected count and fewer than 30 mounted option nodes.

| Options | Vue 3.4.38 before | After | Vue 3.5.40 before | After |
| ---: | ---: | ---: | ---: | ---: |
| 1,000 | 301.01 | 8.31 | 41.68 | 7.96 |
| 2,000 | 1,104.57 | 13.60 | 148.20 | 9.37 |
| 4,000 | 4,744.85 | 12.73 | 653.06 | 9.44 |
| 10,000 | 41,201.40 | 17.81 | 4,222.26 | 17.91 |

The table uses the last run after extracting option windows. An earlier run with the selection index and before the final refactor measured 23.43 ms and 25.38 ms at 10,000 options respectively. The difference between these two runs does not establish a separate speedup from extracting the functions.

These are local scripting and DOM-update measurements. They exclude opening the list, browser paint, real pointer latency and displaying a chip or hidden input for every selected value. Absolute timings vary with the machine, engine and load. The operation-count assertions in [collection-selection.test.ts](../../packages/ui-kit/tests/components/collection-selection.test.ts) serve as a regression check.

## Reproduction

Run the same [measurement file](../../packages/ui-kit/tests/components/selection-performance.test.ts) against each source revision. Copy the file into the matching test directory of an isolated baseline checkout. Use the same Node version, lockfile, warm-up and order for both. In PowerShell:

```powershell
$env:WL_SELECTION_BENCH = "1"
pnpm --filter legato-ui exec vitest run tests/components/selection-performance.test.ts --reporter=verbose
Remove-Item Env:WL_SELECTION_BENCH
```

The kit resolves Vue 3.4.38. To compare the Playground runtime, use the [benchmark configuration](../../packages/ui-kit/scripts/selection-benchmark.config.ts) on both revisions and pass `--config scripts/selection-benchmark.config.ts` to the same command. The version printed by the test identifies the runtime. Never compare an old built package with a new source tree.

See [collection utilities](utilities.md#collection-windows-and-selection) and [the windowed table example](../../apps/playground/src/design-system/examples/WlDataTable.vue).
