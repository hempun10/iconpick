import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { findLocalIcons } from "./plugin";

function fixture(files: string[]) {
  const root = mkdtempSync(join(tmpdir(), "iconpick-"));
  for (const file of files) {
    const path = join(root, "node_modules", file);
    mkdirSync(join(path, ".."), { recursive: true });
    writeFileSync(path, "{}");
  }
  return root;
}

describe("findLocalIcons", () => {
  it("finds @iconify/json and @iconify-json/* sets, the latter winning, and lucide-static tags", () => {
    const root = fixture([
      "@iconify/json/json/mdi.json",
      "@iconify/json/json/lucide.json",
      "@iconify-json/lucide/icons.json",
      "lucide-static/tags.json",
    ]);
    const found = findLocalIcons(root);
    expect(Object.keys(found.sets).sort()).toEqual(["lucide", "mdi"]);
    expect(found.sets.lucide).toBe(join(root, "node_modules/@iconify-json/lucide/icons.json"));
    expect(found.tags.lucide).toBe(join(root, "node_modules/lucide-static/tags.json"));
  });

  it("finds nothing without node_modules", () => {
    expect(findLocalIcons(join(tmpdir(), "iconpick-missing"))).toEqual({ sets: {}, tags: {} });
  });
});
