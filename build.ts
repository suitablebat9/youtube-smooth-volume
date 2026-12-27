import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("./", import.meta.url));
const result = await Bun.build({
  entrypoints: [fileURLToPath(new URL("./src/content.ts", import.meta.url))],
  outdir: root,
  naming: "content.js",
  target: "browser",
  format: "iife",
  minify: false,
  sourcemap: "none",
});

if (!result.success) {
  for (const message of result.logs) console.error(message);
  process.exit(1);
}

console.log("Built content.js — ready to load unpacked in Chrome.");
