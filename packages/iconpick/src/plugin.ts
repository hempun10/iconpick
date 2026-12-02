import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { createUnplugin } from "unplugin";

const LOCAL = "iconpick/local";
const VIRTUAL = "\0iconpick-local";

/** Icon data installed in the project: `@iconify/json`, `@iconify-json/*` and lucide-static's tags. */
export function findLocalIcons(root: string): { sets: Record<string, string>; tags: Record<string, string> } {
  const modules = join(root, "node_modules");
  const sets: Record<string, string> = {};
  const full = join(modules, "@iconify/json/json");
  if (existsSync(full)) {
    for (const file of readdirSync(full)) if (file.endsWith(".json")) sets[file.slice(0, -5)] = join(full, file);
  }
  const split = join(modules, "@iconify-json"); // more specific than @iconify/json, so it wins
  if (existsSync(split)) {
    for (const prefix of readdirSync(split)) {
      const file = join(split, prefix, "icons.json");
      if (existsSync(file)) sets[prefix] = file;
    }
  }
  const lucideTags = join(modules, "lucide-static/tags.json");
  return { sets, tags: existsSync(lucideTags) ? { lucide: lucideTags } : {} };
}

const loaders = (files: Record<string, string>) =>
  `{${Object.entries(files)
    .map(([prefix, file]) => `${JSON.stringify(prefix)}: () => import(${JSON.stringify(file)}).then((m) => m.default)`)
    .join(",\n")}}`;

/**
 * Bundles the icon sets already installed in the project (lazily, one chunk per set) so the
 * picker doesn't fetch them from the CDN. Sets that aren't installed still load from the CDN.
 *
 * Vite: `plugins: [iconpick.vite()]` · webpack/Next: `config.plugins.push(iconpick.webpack())` ·
 * also `.rollup()`, `.esbuild()`, `.rspack()`.
 */
const iconpick = createUnplugin<{ root?: string } | undefined>((options = {}) => ({
  name: "iconpick",
  enforce: "pre",
  resolveId: (id) => (id === LOCAL ? VIRTUAL : null),
  loadInclude: (id) => id === VIRTUAL,
  load(id) {
    if (id !== VIRTUAL) return;
    const { sets, tags } = findLocalIcons(options.root ?? process.cwd());
    return `export const localSets = ${loaders(sets)};\nexport const localTags = ${loaders(tags)};\n`;
  },
  // Vite pre-bundles dependencies with esbuild, which would skip the plugin.
  vite: { config: () => ({ optimizeDeps: { exclude: ["iconpick"] } }) },
}));

export default iconpick;
