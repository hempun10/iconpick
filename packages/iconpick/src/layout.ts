import type { Icon } from "./data";
import { messages } from "./messages";

export type LayoutRow = { type: "header"; category: string } | { type: "icons"; icons: Icon[]; start: number };

export type Layout = {
  /** Icons in display order; an icon's index here is its position in the grid. */
  icons: Icon[];
  rows: LayoutRow[];
  /** rowOf[iconIndex] = index of its row */
  rowOf: number[];
};

/** Splits icons into rows of `columns`, under category headers when `grouped` and any icon has a category. */
export function layoutIcons(icons: Icon[], columns: number, grouped: boolean): Layout {
  const withHeaders = grouped && icons.some((icon) => icon.category);
  const groups = new Map<string, Icon[]>();
  for (const icon of icons) {
    const key = withHeaders ? (icon.category ?? messages.otherCategory) : "";
    const group = groups.get(key);
    if (group) group.push(icon);
    else groups.set(key, [icon]);
  }
  const other = groups.get(messages.otherCategory);
  if (withHeaders && other) {
    groups.delete(messages.otherCategory);
    groups.set(messages.otherCategory, other);
  }

  const layout: Layout = { icons: [], rows: [], rowOf: [] };
  for (const [category, group] of groups) {
    if (withHeaders) layout.rows.push({ type: "header", category });
    for (let i = 0; i < group.length; i += columns) {
      const chunk = group.slice(i, i + columns);
      for (const _ of chunk) layout.rowOf.push(layout.rows.length);
      layout.rows.push({ type: "icons", icons: chunk, start: layout.icons.length });
      layout.icons.push(...chunk);
    }
  }
  return layout;
}

/** The active index after an arrow key, or undefined when the key isn't navigation. */
export function moveActive({ icons, rows, rowOf }: Layout, index: number, key: string): number | undefined {
  if (!icons.length) return;
  if (index < 0) return key === "ArrowDown" ? 0 : undefined;
  if (key === "ArrowLeft") return Math.max(index - 1, 0);
  if (key === "ArrowRight") return Math.min(index + 1, icons.length - 1);
  if (key !== "ArrowUp" && key !== "ArrowDown") return;
  const step = key === "ArrowUp" ? -1 : 1;
  const current = rows[rowOf[index]] as Extract<LayoutRow, { type: "icons" }>;
  for (let r = rowOf[index] + step; r >= 0 && r < rows.length; r += step) {
    const row = rows[r];
    if (row.type === "icons") return row.start + Math.min(index - current.start, row.icons.length - 1);
  }
  return index;
}
