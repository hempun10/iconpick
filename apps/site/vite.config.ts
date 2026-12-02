import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import iconpick from "iconpick/plugin";
import { defineConfig } from "vite";

export default defineConfig({
  // iconpick's own plugin: bundles icon sets installed here (@iconify-json/lucide), the rest load from the CDN.
  plugins: [react(), tailwindcss(), iconpick.vite()],
  // Read the workspace package from source, for instant HMR while working on it.
  resolve: {
    conditions: ["source"],
    alias: [
      // The registry component, at the path shadcn installs it to, so the examples import it the way users do.
      { find: "@/components/ui/icon-picker", replacement: `${import.meta.dirname}/registry/icon-picker.tsx` },
      { find: "@", replacement: `${import.meta.dirname}/src` },
    ],
  },
  server: { port: 3002, strictPort: true },
  // Bundled icon sets are lazy chunks of icon data (Lucide is ~110 kB gzipped), not app code.
  build: { chunkSizeWarningLimit: 1000 },
});
