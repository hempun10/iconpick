import { describe, expect, it } from "vitest";
import { createIconCache, parseIcons, resolveIds, searchIcons } from "./data";

const names = (icons: { name: string }[]) => icons.map((icon) => icon.name);

describe("parseIcons", () => {
  const icons = parseIcons(
    {
      prefix: "x",
      width: 24,
      height: 24,
      icons: { house: { body: "<path/>" }, "arrow-up": { body: "" }, old: { body: "", hidden: true } },
      aliases: { home: { parent: "house" } },
    },
    { tags: { house: ["Building"] } },
  );

  it("keeps visible icons, sorted, with the set's defaults", () => {
    expect(names(icons)).toEqual(["arrow-up", "house"]);
    expect(icons[1]).toMatchObject({ id: "x:house", width: 24, aliases: ["home"] });
    expect(icons[1].keywords).toEqual(["house", "building", "home"]);
  });

  it("orders by category, uncategorized last", () => {
    const grouped = parseIcons(
      { prefix: "x", icons: { a: { body: "" }, b: { body: "" }, c: { body: "" }, d: { body: "" } } },
      { categories: { Two: ["d"], One: ["a", "b"] } },
    );
    expect(grouped.map((i) => `${i.category}:${i.name}`)).toEqual(["Two:d", "One:a", "One:b", "undefined:c"]);
    expect(grouped[3]).not.toHaveProperty("category");
  });
});

describe("searchIcons", () => {
  const icons = parseIcons(
    {
      prefix: "x",
      icons: { house: { body: "" }, book: { body: "" }, "circle-arrow-up": { body: "" }, "arrow-up": { body: "" } },
      aliases: { home: { parent: "house" } },
    },
    { tags: { house: ["Building"], book: ["home"] } },
  );

  it("matches names, aliases and tags, aliases before tags", () => {
    expect(names(searchIcons(icons, "home"))).toEqual(["house", "book"]);
    expect(names(searchIcons(icons, "building"))).toEqual(["house"]);
    expect(names(searchIcons(icons, "nope"))).toEqual([]);
  });

  it("returns everything for a blank query", () => {
    expect(searchIcons(icons, "  ")).toBe(icons);
  });

  it("needs every term, and ranks exact and prefix names first", () => {
    expect(names(searchIcons(icons, "up arrow"))).toEqual(["arrow-up", "circle-arrow-up"]);
    expect(names(searchIcons(icons, "Arrow Up"))).toEqual(["arrow-up", "circle-arrow-up"]);
    expect(names(searchIcons(icons, "circle"))).toEqual(["circle-arrow-up"]);
  });
});

describe("resolveIds", () => {
  it("maps aliases to parents, once each, in search order, grouped by set name", () => {
    const icons = resolveIds(
      ["b:home", "a:home", "a:missing", "a:house"],
      [
        { prefix: "a", icons: { house: { body: "" } }, aliases: { home: { parent: "house" } } },
        { prefix: "b", width: 24, icons: { home: { body: "" } } },
      ],
      { a: { name: "Set A" } },
    );
    expect(icons.map((i) => i.id)).toEqual(["b:home", "a:house"]);
    expect(icons.map((i) => i.category)).toEqual(["b", "Set A"]);
    expect(icons[0].width).toBe(24);
  });
});

describe("createIconCache", () => {
  const store = new Map<string, string>();
  const storage = {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => void store.set(key, value),
    removeItem: (key: string) => void store.delete(key),
    key: (index: number) => [...store.keys()][index] ?? null,
    get length() {
      return store.size;
    },
  } as Storage;
  const icons = parseIcons({ prefix: "x", icons: { a: { body: "" } } });

  it("round-trips, expires and rejects bad data", () => {
    const cache = createIconCache({ storage: () => storage });
    cache.set("x", icons);
    expect(cache.get("x")).toEqual(icons);
    expect(createIconCache({ storage: () => storage, maxAge: -1 }).get("x")).toBeNull();
    store.set("iconpick/icons/bad", JSON.stringify({ savedAt: Date.now(), icons: [{ id: 1 }] }));
    expect(cache.get("bad")).toBeNull();
    store.set("iconpick/icons/broken", "{");
    expect(cache.get("broken")).toBeNull();
  });

  it("clears only its own entries, and survives storage errors", () => {
    store.set("other", "1");
    createIconCache({ storage: () => storage }).clear();
    expect([...store.keys()]).toEqual(["other"]);
    const failing = createIconCache({
      storage: () => {
        throw new Error("blocked");
      },
    });
    expect(failing.get("x")).toBeNull();
    expect(() => failing.set("x", icons)).not.toThrow();
  });
});
