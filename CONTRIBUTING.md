# Contributing

Thanks for helping. Bugs and ideas go in [issues](https://github.com/hempun10/iconpick/issues); for a larger change, open an issue first so we can agree on the approach.

## Setup

Node 20+ and pnpm (the version is pinned in `package.json`, so `corepack enable` picks it up).

```bash
pnpm install
pnpm dev        # library in watch mode + docs site on http://localhost:3002
```

- `packages/iconpick`: the library.
- `apps/site`: the docs site and the shadcn registry component (`apps/site/registry`).

## Before opening a pull request

```bash
pnpm lint       # Biome; `pnpm format` fixes most issues
pnpm typecheck
pnpm test
pnpm test:e2e   # Playwright; set CHROMIUM_PATH to use a browser you already have
pnpm changeset  # if the change affects the published package
```

CI runs the same checks on every pull request.

## Releases

Merging changesets into `main` opens a "Version packages" pull request. Merging that one publishes to npm.
