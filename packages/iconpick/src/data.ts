import { localSets, localTags } from "iconpick/local";

export type Icon = {
  /** "prefix:name", e.g. "lucide:house" */
  id: string;
  prefix: string;
  name: string;
  /** Inner SVG markup */
  body: string;
  width: number;
  height: number;
  /** Other names, e.g. "home" for lucide:house */
  aliases: string[];
  /** Lowercased name, aliases and tags used for search */
  keywords: string[];
  /** Category header the icon is listed under, when its set has categories */
  category?: string;
};

export type IconResolverOptions = {
  cdnUrl?: string;
  apiUrl?: string;
  /** Aborted when the picker unmounts or needs to load again. */
  signal?: AbortSignal;
};

/** Returns every icon of a set, sync or async. Icons are listed in the order returned, grouped by `category`. */
export type IconResolver = (prefix: string, options: IconResolverOptions) => Icon[] | Promise<Icon[]>;

type IconifyJSON = {
  prefix: string;
  width?: number;
  height?: number;
  icons: Record<string, { body: string; width?: number; height?: number; hidden?: boolean }>;
  aliases?: Record<string, { parent: string }>;
  categories?: Record<string, string[]>;
};

export const CDN_URL = "https://cdn.jsdelivr.net/npm";
export const API_URL = "https://api.iconify.design";

// Iconify data only has names and aliases; some sets publish search tags too (path under cdnUrl).
const TAGS: Record<string, string> = { lucide: "lucide-static/tags.json" };
const cache = new Map<string, Promise<Icon[]>>();

async function fetchJSON<T>(url: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.json() as Promise<T>;
}

/**
 * Loads a whole Iconify set: from the project's own packages when the iconpick bundler plugin found it
 * installed (`@iconify-json/${prefix}` or `@iconify/json`), else from `${cdnUrl}/@iconify-json/${prefix}/icons.json`.
 * Categories come from the set itself or `${apiUrl}/collection`. Cached in memory per page.
 */
export const defaultIconResolver: IconResolver = (prefix, { cdnUrl = CDN_URL, apiUrl = API_URL } = {}) => {
  const key = `${cdnUrl}|${apiUrl}|${prefix}`;
  let icons = cache.get(key);
  if (!icons) {
    const p = encodeURIComponent(prefix);
    const tags = TAGS[prefix];
    // Not aborted with the picker: the shared request may still serve other pickers.
    const local = localSets[prefix];
    const localTagSet = localTags[prefix];
    icons = Promise.all([
      (local ? local() : fetchJSON(`${cdnUrl}/@iconify-json/${p}/icons.json`)) as Promise<IconifyJSON>,
      (localTagSet ? localTagSet() : tags ? fetchJSON(`${cdnUrl}/${tags}`) : Promise.resolve({})).catch(
        () => ({}),
      ) as Promise<Record<string, string[]>>,
      // Categories are optional: a slow or rate-limited API mustn't hold up the icons.
      fetchJSON<{ categories?: Record<string, string[]> }>(
        `${apiUrl}/collection?prefix=${p}`,
        AbortSignal.timeout(4000),
      ).catch(() => ({
        categories: undefined,
      })),
    ]).then(([set, tags, collection]) =>
      parseIcons(set, { tags, categories: set.categories ?? collection.categories }),
    );
    icons.catch(() => cache.delete(key)); // let the next load retry
    cache.set(key, icons);
  }
  return icons;
};

/** Turns Iconify JSON (an `@iconify-json/*` icons.json, or an API response) into icons. */
export function parseIcons(
  set: IconifyJSON,
  { tags = {}, categories = {} }: { tags?: Record<string, string[]>; categories?: Record<string, string[]> } = {},
): Icon[] {
  const categoryOf = new Map<string, string>();
  const order = Object.keys(categories);
  for (const [category, names] of Object.entries(categories)) {
    for (const name of names) if (!categoryOf.has(name)) categoryOf.set(name, category);
  }
  const icons = new Map<string, Icon>();
  for (const [name, icon] of Object.entries(set.icons)) {
    if (icon.hidden) continue;
    icons.set(name, {
      id: `${set.prefix}:${name}`,
      prefix: set.prefix,
      name,
      body: icon.body,
      width: icon.width ?? set.width ?? 16,
      height: icon.height ?? set.height ?? 16,
      aliases: [],
      keywords: [name, ...(tags[name] ?? []).map((tag) => tag.toLowerCase())],
      ...(categoryOf.has(name) && { category: categoryOf.get(name) }),
    });
  }
  for (const [alias, { parent }] of Object.entries(set.aliases ?? {})) {
    icons.get(parent)?.aliases.push(alias);
    icons.get(parent)?.keywords.push(alias);
  }
  const rank = (icon: Icon) => (icon.category ? order.indexOf(icon.category) : order.length);
  return [...icons.values()].sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name));
}

/** Every term must match a keyword; exact names and aliases come first, then name matches, then tags. */
export function searchIcons(icons: Icon[], query: string): Icon[] {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return icons;
  const slug = terms.join("-");
  const rank = ({ name, aliases }: Icon) =>
    name === slug || aliases.includes(slug) ? 0 : name.startsWith(slug) ? 1 : name.includes(slug) ? 2 : 3;
  return icons
    .filter((icon) => terms.every((term) => icon.keywords.some((k) => k.includes(term))))
    .sort((a, b) => rank(a) - rank(b));
}

const searches = new Map<string, Icon[]>();

/** Searches icon names across every Iconify set; each icon's `category` is its set's name. Results are cached per page. */
export async function searchAllIcons(
  query: string,
  { apiUrl = API_URL, signal }: Omit<IconResolverOptions, "cdnUrl"> = {},
): Promise<Icon[]> {
  const key = `${apiUrl}|${query.trim().toLowerCase()}`;
  const cached = searches.get(key);
  if (cached) return cached;
  // The public API returns at most 128 results.
  const { icons: ids, collections = {} } = await fetchJSON<{
    icons: string[];
    collections?: Record<string, { name: string }>;
  }>(`${apiUrl}/search?query=${encodeURIComponent(query)}&limit=128`, signal);
  const names = new Map<string, string[]>();
  for (const id of ids) {
    const [prefix, name] = id.split(":");
    names.set(prefix, [...(names.get(prefix) ?? []), name]);
  }
  // ponytail: one request per matching set (~60 for common words); a proxy that batches them is the upgrade.
  const sets = await Promise.all(
    [...names].map(([prefix, list]) =>
      fetchJSON<IconifyJSON>(
        `${apiUrl}/${encodeURIComponent(prefix)}.json?icons=${list.map(encodeURIComponent).join(",")}`,
        signal,
      ).catch((error) => {
        if (signal?.aborted) throw error;
        return null; // skip a set that failed, keep the rest
      }),
    ),
  );
  const icons = resolveIds(
    ids,
    sets.filter((set) => set !== null),
    collections,
  );
  // ponytail: keeps the last 50 queries; repeat searches cost nothing and don't count against the API's rate limit.
  searches.set(key, icons);
  const oldest = searches.keys().next().value;
  if (searches.size > 50 && oldest) searches.delete(oldest);
  return icons;
}

/** Maps search ids (which may be aliases) to icons, in search order, once each. */
export function resolveIds(
  ids: string[],
  sets: IconifyJSON[],
  collections: Record<string, { name: string }> = {},
): Icon[] {
  const byId = new Map<string, Icon>();
  for (const icon of sets.flatMap((set) => parseIcons(set))) {
    icon.category = collections[icon.prefix]?.name ?? icon.prefix;
    byId.set(icon.id, icon);
    for (const alias of icon.aliases) byId.set(`${icon.prefix}:${alias}`, icon);
  }
  return [...new Set(ids.map((id) => byId.get(id)).filter((icon) => icon !== undefined))];
}

export type IconCache = {
  /** Cached icons, or null when missing, expired or invalid. */
  get: (prefix: string) => Icon[] | null;
  set: (prefix: string, icons: Icon[]) => void;
  delete: (prefix: string) => void;
  /** Removes every entry of this cache. */
  clear: () => void;
};

const isIcon = (value: unknown): value is Icon => {
  const icon = value as Icon;
  return (
    typeof icon?.id === "string" &&
    typeof icon.name === "string" &&
    typeof icon.prefix === "string" &&
    typeof icon.body === "string" &&
    typeof icon.width === "number" &&
    typeof icon.height === "number" &&
    Array.isArray(icon.aliases) &&
    Array.isArray(icon.keywords)
  );
};

/**
 * A persistent icon cache (localStorage by default) to wrap a resolver with:
 * `(prefix, options) => cache.get(prefix) ?? defaultIconResolver(prefix, options).then(...)`.
 * Storage failures are ignored; stored data is validated on read.
 */
export function createIconCache({
  name = "iconpick/icons",
  maxAge = 7 * 24 * 60 * 60 * 1000,
  storage = () => globalThis.localStorage,
}: {
  name?: string;
  maxAge?: number;
  storage?: () => Storage;
} = {}): IconCache {
  const key = (prefix: string) => `${name}/${prefix}`;
  const attempt = <T>(fn: () => T): T | null => {
    try {
      return fn();
    } catch {
      return null;
    }
  };
  return {
    get: (prefix) =>
      attempt(() => {
        const entry = JSON.parse(storage().getItem(key(prefix)) ?? "null");
        const fresh = typeof entry?.savedAt === "number" && Date.now() - entry.savedAt < maxAge;
        return fresh && Array.isArray(entry.icons) && entry.icons.every(isIcon) ? (entry.icons as Icon[]) : null;
      }),
    set: (prefix, icons) =>
      void attempt(() => storage().setItem(key(prefix), JSON.stringify({ savedAt: Date.now(), icons }))),
    delete: (prefix) => void attempt(() => storage().removeItem(key(prefix))),
    clear: () =>
      void attempt(() => {
        const store = storage();
        const keys = Array.from({ length: store.length }, (_, i) => store.key(i));
        for (const k of keys) if (k?.startsWith(`${name}/`)) store.removeItem(k);
      }),
  };
}

export function toSvg(icon: Icon, size: number | string = "1em"): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${icon.width} ${icon.height}">${icon.body}</svg>`;
}
