# docs-shell Specification

## Purpose
TBD - created by archiving change extract-docs-shell-consumption. Update Purpose after archive.

## Requirements

### Requirement: Isolated Docs Shell Boundary
`vd3-docs` SHALL consume its reusable shell from `src/shell/**` and `scripts/shell/**` configured via `src/docs.config.ts` and `src/brand.ts`, with zero site-specific package/route references inside `src/shell/**` or `scripts/shell/**`.

#### Scenario: Shell sync and purity gate
- **WHEN** `pnpm run sync:shell:check` runs
- **THEN** every file under `src/shell/**` and `scripts/shell/**` matches `src/shell/.shell-sync.json` SHA-256 hashes and contains no VD3-specific symbols (`@vanduo-oss/vd3-charts`, `@vanduo-oss/vd3-flowchart`, `vd3.vanduo.dev`, `Vd3Mark`, `Vd3BrandMark`, `vd3Catalog`, or `cbun`).
