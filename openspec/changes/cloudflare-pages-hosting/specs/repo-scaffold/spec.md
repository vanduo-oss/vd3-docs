## MODIFIED Requirements

### Requirement: README states launched status honestly

The README SHALL identify this Vue 3 docs site, name `@vanduo-oss/vd3`,
charts, and flowchart, and state that published packages are dogfooded and
deployed at `https://vd3.vanduo.dev/` by uploading `dist/` to Cloudflare
Pages. It MUST NOT treat `@vanduo-oss/vdl-cbun` as a dependency or claim the
`vanduo.dev` apex.

#### Scenario: a visitor learns the repo state from the README alone

- **GIVEN** a contributor who has never seen the vd3 program plan
- **WHEN** they read `README.md` at the repo root
- **THEN** they learn what the repo hosts (vd3-line docs), that the site
  dogfoods the published `@vanduo-oss/vd3`, `@vanduo-oss/vd3-charts`, and
  `@vanduo-oss/vd3-flowchart` packages, and that merges to `main` upload
  `dist/` to Cloudflare Pages for `https://vd3.vanduo.dev/` — with no
  `@vanduo-oss/vdl-cbun` dependency, pre-scaffold, deploys-disabled, or
  `vanduo.dev`-apex-CNAME claims

### Requirement: feature-branch PR publish policy

`CONTRIBUTING.md` MUST require short-lived feature branches and a pull request
into `main` for shipping work. Contributors MUST NOT push commits directly to
`main`. Branch names MAY use a `docs/…` (or similar) prefix; package-style
`dev-vXXX` names are NOT required. CI MUST run on the PR; Cloudflare Pages MUST
continue to deploy from `main` after merge.

#### Scenario: contributor learns the publish path

- **GIVEN** a contributor reading `CONTRIBUTING.md`
- **WHEN** they check Branch and Push Policy
- **THEN** they are instructed to open a feature-branch PR to `main`, not to
  push commits straight to `main`, and they learn Cloudflare Pages still
  deploys from `main` after merge
