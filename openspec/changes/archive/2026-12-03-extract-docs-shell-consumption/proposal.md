# Extract Reusable Docs Shell & Consume `vd3-docs-template`

## Why

`vd3-docs` mixed the reusable documentation shell (site dock, sidebar, search modal, theme customizer, CSS, and SSG sitemap/search scripts) with VD3-specific catalog pages, CBUN demos, and Oola marketing assets. External projects could not cleanly adopt the docs shell as a starter template, and `vd3-docs` had no isolated boundary for shell updates.

## What Changes

- Isolate the reusable shell under `src/shell/**` and `scripts/shell/**`, driven by `src/docs.config.ts` (pure TS metadata) and `src/brand.ts` (Vue brand mark + favicon hooks).
- Refactor `vd3-docs` on local branch `dev-v196` to consume `src/shell/**` and `scripts/shell/**` from the standalone `vd3-docs-template` repository via `scripts/sync-shell.mjs` and `src/shell/.shell-sync.json`.
- Add `pnpm run sync:shell` and `pnpm run sync:shell:check` (plus `tests/unit/shell-sync.spec.ts`) to prevent un-synced local shell drift or site-specific leaks inside `src/shell/`.
- Split `src/styles/docs.css` into synced `src/shell/styles/shell.css`, `src/styles/site.css`, and route-scoped `/changelog` styles to preserve the `408.5 KiB` homepage gzip budget.

## Non-Goals

Publishing a new npm package, adding a custom npm installer CLI, changing public routes or search index contents, or pushing/deploying without explicit authorization.
