## MODIFIED Requirements

### Requirement: the Pages deploy workflow gates on type, a11y, and size

`deploy.yml` SHALL run typecheck, `test:a11y`, and `test:size` on the
base-`/` build before `wrangler pages deploy`. A failing gate MUST stop the
publish. The upload target is Cloudflare Pages project `vd3-docs`.

#### Scenario: a failing gate blocks the deploy

- **GIVEN** `deploy.yml` after this change
- **WHEN** the build job runs on a push to `main`
- **THEN** `pnpm run typecheck`, `pnpm run test:a11y`, and `pnpm run test:size`
  all run before `wrangler pages deploy`, any non-zero exit fails the job so
  nothing is published, and the uploaded directory is the base-`/` build
