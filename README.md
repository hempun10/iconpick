# iconpick

A headless, composable icon picker for React. See [packages/iconpick](packages/iconpick/README.md).

<a href="https://iconpick.hearloop.app">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/hempun10/iconpick/main/.github/assets/demo-dark.png" />
    <img alt="iconpick: a searchable grid of Lucide icons, with the highlighted icon's name in the footer" src="https://raw.githubusercontent.com/hempun10/iconpick/main/.github/assets/demo-light.png" width="640" />
  </picture>
</a>

[Docs and live demo](https://iconpick.hearloop.app)

| Path                | What                                                              |
| ------------------- | ----------------------------------------------------------------- |
| `packages/iconpick` | The library (tsdown, Vitest)                                      |
| `apps/site`         | The landing page and shadcn registry (Vite, Tailwind, Playwright) |

```bash
pnpm install
pnpm dev          # library in watch mode + site on http://localhost:3002
pnpm test         # unit tests
pnpm test:e2e     # site end-to-end tests (CHROMIUM_PATH=… to use a local browser)
pnpm lint         # Biome; `pnpm format` to fix
pnpm typecheck
pnpm build
pnpm changeset    # describe a change to iconpick for the next release
```

See [CONTRIBUTING.md](CONTRIBUTING.md) to work on it.

## License

MIT. Icons belong to their sets' authors and keep their own licenses.
