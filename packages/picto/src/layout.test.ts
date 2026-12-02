import { describe, expect, it } from "vitest";
import { parseIcons } from "./data";
import { layoutIcons, moveActive } from "./layout";

const icons = parseIcons(
  { prefix: "x", icons: { a: { body: "" }, b: { body: "" }, c: { body: "" }, d: { body: "" }, e: { body: "" } } },
  { categories: { Two: ["d", "e"], One: ["a", "b"] } },
);

describe("layoutIcons", () => {
  it("puts icons under headers, with 'Other' last", () => {
    const layout = layoutIcons(icons, 2, true);
    expect(layout.rows.map((r) => (r.type === "header" ? r.category : r.icons.map((i) => i.name).join("")))).toEqual([
      "Two",
      "de",
      "One",
      "ab",
      "Other",
      "c",
    ]);
    expect(layout.rowOf).toEqual([1, 1, 3, 3, 5]);
  });

  it("has no headers when not grouped", () => {
    expect(layoutIcons(icons, 2, false).rows.every((row) => row.type === "icons")).toBe(true);
  });
});

describe("moveActive", () => {
  const layout = layoutIcons(icons, 2, true); // [d e] [a b] [c]

  it("starts with ArrowDown and leaves other keys to the input", () => {
    expect(moveActive(layout, -1, "ArrowDown")).toBe(0);
    expect(moveActive(layout, -1, "ArrowLeft")).toBeUndefined();
    expect(moveActive(layout, 0, "Enter")).toBeUndefined();
  });

  it("moves across rows, skipping headers and clamping the column", () => {
    expect(moveActive(layout, 1, "ArrowDown")).toBe(3); // e -> b
    expect(moveActive(layout, 3, "ArrowDown")).toBe(4); // b -> c
    expect(moveActive(layout, 4, "ArrowDown")).toBe(4);
    expect(moveActive(layout, 2, "ArrowUp")).toBe(0);
    expect(moveActive(layout, 4, "ArrowRight")).toBe(4);
    expect(moveActive(layout, 0, "ArrowLeft")).toBe(0);
  });
});
