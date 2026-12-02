// The demos' user-facing strings, in one place so the site can be translated later.
// The code samples stay as written: they're source code readers copy.
export const messages = {
  loading: "Loading…",
  error: "Couldn't load icons. Check your connection.",
  empty: "No icons found.",
  noActiveIcon: "Select an icon…",
  chooseIcon: "Choose an icon",
  searchIcons: "Search icons…",
  searchIconsTitle: "Search icons",
  searchSet: (set: string) => `Search ${set}…`,
  searchEverySet: "Search every set, like rocket",
  iconSet: "Icon set",
  everySet: "Every set",
  copySvg: "Copy SVG",
  toPick: "to pick",
  toClose: "to close",
  sourceEverySet: "Searching names across every Iconify set.",
  sourceBundled: (prefix: string) => `Bundled from @iconify-json/${prefix}, installed in this project.`,
  sourceCdn: "Not installed here, so it loads from jsDelivr.",
};
