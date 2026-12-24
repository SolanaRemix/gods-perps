import { copyFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const from = join(root, "node_modules/@electric-sql/pglite/dist");
const to = join(root, ".vercel/output/functions/__server.func/_libs");
const files = ["pglite.wasm", "pglite.data", "initdb.wasm"];

if (!existsSync(to)) {
  console.log("[pglite] server bundle not present, skip");
  process.exit(0);
}

for (const name of files) {
  copyFileSync(join(from, name), join(to, name));
}
console.log("[pglite] copied wasm assets next to the server bundle");
