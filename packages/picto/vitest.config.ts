import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  // In the library itself, "picto/local" is the empty default; the bundler plugin replaces it in apps.
  resolve: { alias: { "picto/local": fileURLToPath(new URL("./src/local.ts", import.meta.url)) } },
  test: { environment: "node" },
});
