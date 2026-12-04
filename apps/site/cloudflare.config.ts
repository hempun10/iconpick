import { defineConfig } from "cf/config";

// The docs site is static: `pnpm deploy` builds it, then uploads dist/ as an assets-only Worker.
export default defineConfig({
  worker: { name: "iconpick", compatibilityDate: "2026-12-04" },
});
