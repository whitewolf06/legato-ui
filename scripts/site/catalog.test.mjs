import assert from "node:assert/strict";
import test from "node:test";
import { catalogSize, syncCatalogCounts } from "./catalog.mjs";

test("synchronizes Russian counts while keeping other numbers and illustrations intact", () => {
  const source = '<meta content="72 компонента, 113 SVG-иконок."><b data-catalog-count>72</b><img width="720">';
  const current = syncCatalogCounts(source, { components: 81, icons: 104 });
  assert.equal(current, '<meta content="81 компонент, 104 SVG-иконки."><b data-catalog-count>81</b><img width="720">');
  assert.equal(syncCatalogCounts(current, { components: 112, icons: 111 }).includes("112 компонентов, 111 SVG-иконок"), true);
  const snapshot = syncCatalogCounts(source);
  assert.ok(catalogSize().components > 0);
  assert.equal(syncCatalogCounts(snapshot), snapshot);
});
