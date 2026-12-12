import vue from "@vitejs/plugin-vue";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// Resolve both the parent application and the SFC against the Playground runtime.
const runtime = fileURLToPath(new URL("../../../apps/playground/node_modules/vue/dist/vue.runtime.esm-bundler.js", import.meta.url));

export default defineConfig({
  plugins: [vue()],
  resolve: { alias: [{ find: /^vue$/, replacement: runtime }] },
  test: {
    environment: "jsdom",
    setupFiles: ["tests/setup.ts"],
    include: ["tests/components/selection-performance.test.ts"]
  }
});
