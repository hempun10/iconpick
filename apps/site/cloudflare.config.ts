import { defineConfig, triggers } from "cf/config";

// The docs site is static: `pnpm deploy` builds it, then uploads dist/ as an assets-only Worker.
export default defineConfig({
  worker: {
    name: "iconpick",
    compatibilityDate: "2026-12-04",
    domains: ["iconpick.hearloop.app"],
    // hearloop.app routes every subdomain (*.hearloop.app/*) to its own Worker, and routes run before custom
    // domains. This more specific route sends iconpick.hearloop.app here first.
    triggers: [triggers.fetch({ pattern: "iconpick.hearloop.app/*", zone: "hearloop.app" })],
  },
});
