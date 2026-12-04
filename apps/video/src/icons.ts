import lucide from "@iconify-json/lucide/icons.json";
import materialSymbols from "@iconify-json/material-symbols/icons.json";
import mdi from "@iconify-json/mdi/icons.json";
import ph from "@iconify-json/ph/icons.json";
import tabler from "@iconify-json/tabler/icons.json";
import { type Icon, parseIcons } from "iconpick";

// Bundled sets, so every frame renders the same icons with no network.
const sets = { lucide, tabler, ph, "material-symbols": materialSymbols, mdi };
export type SetPrefix = keyof typeof sets;

const parsed = new Map<string, Icon[]>();
export function resolveIcons(prefix: string): Icon[] {
  let icons = parsed.get(prefix);
  if (!icons) {
    icons = parseIcons(sets[prefix as SetPrefix] as Parameters<typeof parseIcons>[0]);
    parsed.set(prefix, icons);
  }
  return icons;
}
