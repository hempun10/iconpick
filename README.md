# iconpick

A headless, composable icon picker for React. See [packages/iconpick](packages/iconpick/README.md).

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
