import { defineConfig } from "tsdown";

export default defineConfig([
  {
    // The React parts: ESM only, marked as a client module for React Server Components.
    entry: { index: "src/index.tsx", local: "src/local.ts" },
    format: "esm",
    platform: "neutral",
    dts: true,
    clean: true,
    // Left as an import so the bundler plugin can swap in the project's installed icon sets.
    deps: { neverBundle: ["iconpick/local"] },
    outputOptions: { banner: (chunk) => (chunk.name === "index" ? '"use client";' : "") },
    publint: true,
  },
  {
    // The bundler plugin: ESM and CommonJS, so a CommonJS next.config.js can require it.
    entry: { plugin: "src/plugin.ts" },
    format: ["esm", "cjs"],
    platform: "node",
    dts: true,
    clean: false,
    outputOptions: { exports: "named" },
  },
]);
