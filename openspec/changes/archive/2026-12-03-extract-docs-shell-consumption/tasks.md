# Tasks

1. [x] Create standalone `vd3-docs-template` repository with isolated `src/shell/**` and `scripts/shell/**`.
2. [x] Add `scripts/sync-shell.mjs`, `src/docs.config.ts`, and `src/brand.ts` to `vd3-docs` (`dev-v196`).
3. [x] Sync `src/shell/**` and `scripts/shell/**` and remove old root duplicates.
4. [x] Split `src/styles/docs.css` into `src/shell/styles/shell.css`, `src/styles/site.css`, and `src/pages/changelog.vue`.
5. [x] Update imports, `package.json` scripts, `tests/unit/lint-config.spec.ts`, and add `tests/unit/shell-sync.spec.ts`.
6. [x] Run full `vd3-docs` quality gates (`sync:shell:check`, `typecheck`, `lint`, `stylelint`, `format:check`, `build`, `test`, `test:content`, `test:size`, `test:smoke`, `test:theme`, `test:a11y`).
