# iconpick

A headless, composable icon picker for React. Lucide, Tabler, Material and every other [Iconify](https://icon-sets.iconify.design) set.

<a href="https://iconpick.hearloop.app">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/hempun10/iconpick/main/.github/assets/demo-dark.png" />
    <img alt="iconpick: a searchable grid of Lucide icons, with the highlighted icon's name in the footer" src="https://raw.githubusercontent.com/hempun10/iconpick/main/.github/assets/demo-light.png" width="640" />
  </picture>
</a>

[Docs and live demo](https://iconpick.hearloop.app)

- **Any icon set**: set `prefix` to one of 290 sets, or leave it out to search all of them.
- **Local first**: with the bundler plugin, sets installed in your project are bundled; the rest load from a CDN.
- **Unstyled and composable**: style each part with Tailwind, CSS or `[iconpick-*]` attributes, and swap in your own components with `render` (like Base UI) or `components`.
- **Fast**: virtualized, with search in the browser.
- **Accessible**: keyboard navigation, labelled icons, `aria-activedescendant` from the search field.

## Install

```bash
pnpm add iconpick
```

## Usage

```tsx
import { IconPicker } from "iconpick";

export function MyIconPicker() {
  return (
    <IconPicker.Root prefix="lucide" onIconSelect={(icon) => console.log(icon.id)} className="flex h-96 flex-col">
      <IconPicker.Search />
      <IconPicker.Viewport>
        <IconPicker.Loading>Loading…</IconPicker.Loading>
        <IconPicker.Empty>No icons found.</IconPicker.Empty>
        <IconPicker.List />
      </IconPicker.Viewport>
    </IconPicker.Root>
  );
}
```

## Use the icon sets you have installed

```ts
// vite.config.ts
import iconpick from "iconpick/plugin";

export default defineConfig({ plugins: [iconpick.vite()] });
```

For each set the picker looks for `@iconify-json/<set>`, then `@iconify/json`, and falls back to jsDelivr.
Also available: `iconpick.webpack()` (Next.js), `iconpick.rollup()`, `iconpick.esbuild()`, `iconpick.rspack()`.

## Bring your own components

```tsx
import { Input } from "@base-ui/react/input";

<IconPicker.Search render={<Input />} />
<IconPicker.Search render={(props) => <MyInput {...props} />} />
<IconPicker.List components={{ Icon: MyIcon, Row: MyRow, CategoryHeader: MyHeader }} />
```

## API

| Export                                                                             | What it is                                                                                  |
| ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| `IconPicker.Root`                                                                  | `prefix`, `onIconSelect`, `columns`, `sticky`, `resolveIcons`, `cdnUrl`, `apiUrl`, `render` |
| `IconPicker.Search`, `Viewport`, `List`, `Loading`, `Error`, `Empty`, `ActiveIcon` | The parts                                                                                   |
| `useActiveIcon()`                                                                  | The hovered or keyboard-chosen icon                                                         |
| `IconSvg`, `toSvg()`                                                               | Draw an icon, or get it as an SVG string                                                    |
| `defaultIconResolver`, `createIconCache()`                                         | Loading and caching icon sets                                                               |
| `searchIcons`, `searchAllIcons`, `mergeProps`                                      | Lower-level helpers                                                                         |

Styling hooks: `[iconpick-root]` (`data-focused`), `[iconpick-search]`, `[iconpick-viewport]`, `[iconpick-list]`, `[iconpick-row]`, `[iconpick-icon]` (`data-active`), `[iconpick-category-header]`, `[iconpick-loading]`, `[iconpick-empty]`, `[iconpick-error]`, and the CSS variables `--iconpick-viewport-width`, `--iconpick-viewport-height`, `--iconpick-row-height`, `--iconpick-category-header-height`, `--iconpick-list-columns`, `--iconpick-list-width`.

Icons are provided by Iconify and each set's authors, under their own licenses.

## License

MIT
