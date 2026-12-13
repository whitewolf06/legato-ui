import { cpSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

// A local reference for the same markup. Keep this copy out of Git and build inputs.
const source = fileURLToPath(new URL("../packages/ui-kit/styles/", import.meta.url));
const target = fileURLToPath(new URL("../apps/playground/qa/.reference/", import.meta.url));
mkdirSync(target, { recursive: true });
for (const entry of ["base.css", "primitives.css", "tokens.css", "components"]) {
  cpSync(join(source, entry), join(target, entry), { recursive: true });
}
writeFileSync(join(target, "snapshot.json"), JSON.stringify({ captured: new Date().toISOString() }));
console.log("Local style reference saved for /qa/type.html");
