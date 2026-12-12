# Contributing

Thanks for your interest in `vd3-docs`.

## Current Status

`vd3-docs` is the documentation and demo site for the **vd3 line** of Vanduo UI
(`private: true`). It dogfoods the published `@vanduo-oss/vd3`,
`@vanduo-oss/vd3-charts`, and `@vanduo-oss/vd3-flowchart` packages.

## Development Setup

### Prerequisites

- **Node.js ≥ 26** (matches `engines.node` in `package.json`).
- **Corepack enabled** (ships with Node.js, activates pnpm):
  ```sh
  corepack enable
  ```

### First-time Setup

```sh
corepack enable
pnpm install
pnpm run build           # Verifies the static build works (all nav.ts routes)
pnpm test                # Vitest unit/wrapper suite
pnpm run test:e2e        # Playwright visual-parity, Chromium Desktop
pnpm run test:a11y       # axe accessibility smoke
```

### Useful Checks

```sh
pnpm run lint
pnpm run stylelint
pnpm run format:check
pnpm run typecheck
pnpm test
pnpm run build
pnpm run test:size       # Initial JS/CSS dependency graph: home 375, docs 400 KiB gzip
```

## CI cost

`ci.yml` is one job, `timeout-minutes: 20`: typecheck, lint, stylelint,
format, build, unit tests, search corpus check, size budget, and Chromium
`test:smoke` (global search, docs navigation, and CBUN flowchart breakpoints)
and `test:theme` (rendered theme colors and contrast). The full visual-parity suite and the broader
accessibility matrix stay local (`pnpm run test:e2e` / `test:a11y`).
`pnpm run test:spacing` checks that demo controls on every content route keep at least 8px of clear air, including button rings. `test:e2e` runs that spec with the rest of the Chromium suite.

`deploy.yml` build job is `timeout-minutes: 25` and also runs `test:a11y`.
GitHub bills minutes used. Run remote workflows only as part of an authorized
merge or release.

## Security Rules

The `.npmrc` mirrors the vd3 line's hardened install policy. Honor it:

1. **Always use `pnpm`** — never `npm install` or `yarn`.
2. **Pin exact versions** — `save-exact=true` is enforced by `.npmrc`.
3. **Keep `ignore-scripts=true`** — allow-list build scripts via
   `onlyBuiltDependencies` in `pnpm-workspace.yaml`, not a global override.
4. **Review `pnpm audit` output** before merging changes that touch
   dependencies.
5. **Adding new dependencies requires a justification** in the OpenSpec
   proposal's change rationale.

## OpenSpec Change Folders

Every meaningful change ships as an OpenSpec folder under
`openspec/changes/`. A change folder contains:

- `proposal.md` — the _why_ and the _what_.
- `design.md` — design notes and trade-offs (optional).
- `tasks.md` — a numbered checklist of work.
- `specs/<capability>/spec.md` — normative acceptance criteria (delta format).

Validate with `openspec validate <change> --strict`, implement the tasks, then
`openspec archive <change>` to promote the spec deltas and move the change under
`openspec/changes/archive/`.

Archived changes in the tree:

- `init-docs-scaffold` — repo scaffold and tooling.
- `docs-clone-and-strip` — cloned the prior docs site and stripped it to a
  Vue3-only surface for the vd3 line.
- `docs-content` — Vue3-only content that dogfoods the real `@vanduo-oss/vd3` /
  dedicated charts/flowchart components.
- `docs-hardening` — visual-parity baselines, axe a11y smoke, and the size
  budget.

## Branch and Push Policy

Start a `dev-vXXX` branch from freshly fetched `origin/main`. Keep work and commits
local until the user and agent are satisfied with local QA. Push, PR, merge,
publish, and deploy each require explicit authorization. Do not edit `main`.
CI runs on the pull request. After merge, Cloudflare Pages deploys from `main`.
Record meaningful changes in `openspec/changes/` and retain local QA evidence.

## Updating Visual Baselines

The Playwright visual-parity suite at `tests/e2e/visual-parity.spec.ts` uses
checked-in baselines under `tests/e2e/visual-parity.spec.ts-snapshots/`. To
refresh them after an intentional visual change:

```sh
pnpm exec playwright test visual-parity --project='Chromium Desktop' --update-snapshots
```

Inspect the diff carefully before committing — visual changes can hide
regressions. (Note: the suite allows `maxDiffPixelRatio: 0.03`, so sub-threshold
changes may not force a baseline rewrite.)

## Coding Standards

- **TypeScript** strict. `pnpm run typecheck` must pass.
- **ESLint** flat config. `pnpm run lint` must pass.
- **Stylelint** for `src/**/*.css`. `pnpm run stylelint` must pass.
- **Prettier** formatting. `pnpm run format:check` must pass; run
  `pnpm run format` to fix locally.
- **Dogfood the published packages** — render the real `Vd*` components,
  composables, and theme layer from `@vanduo-oss/vd3` (and the canvas widgets
  from `@vanduo-oss/vd3-charts` and `@vanduo-oss/vd3-flowchart`) rather than reimplementing them. The site
  registers the `VanduoVue` plugin and imports `@vanduo-oss/vd3/css`.
- **Component naming** — doc-site SFCs are PascalCase files under `src/`
  (`layout/`, `overlays/`, `pages/`, …); the `Vd*` component names come from the
  upstream packages.

## Building the docs site

Commands for this repository (not for apps that consume `@vanduo-oss/vd3`):

```sh
pnpm build              # vite-ssg → static dist/
pnpm preview            # serve the built output locally
pnpm vue-tsc --noEmit   # type safety
pnpm test               # Vitest
pnpm run test:a11y      # axe smoke
```

The SSG build also catches unguarded `window` / `document` access. Consumer
production guidance lives in the Production guide, not here.

## Release Process

`vd3-docs` is `private: true` and is **not** published as an npm package — it
deploys as a static site to Cloudflare Pages. GitHub Actions builds `dist/`
with Node 26 and uploads it with Wrangler. There is no `npm publish` step and
no Cloudflare Git build. Treat `main` as the source of truth and the OpenSpec
change folder as the spec record.

## Communication

Internal coordination happens in OpenSpec change folders and in
`openspec/specs/`. For the packages this site consumes, see
[`@vanduo-oss/vd3`](https://github.com/vanduo-oss/vd3),
[`@vanduo-oss/vd3-charts`](https://github.com/vanduo-oss/vd3-charts),
[`@vanduo-oss/vd3-flowchart`](https://github.com/vanduo-oss/vd3-flowchart).

## Coordinated library QA

Use a development branch in both repositories. Build the sibling vd3 first, then
stage its published files so Vite, vue-tsc, Vitest and declaration checks all read
the same artifact (Vite aliases alone do not cover every checker):

```sh
node scripts/local-vd3.mjs stage
pnpm typecheck && pnpm test && pnpm build
pnpm test:content && pnpm test:size && pnpm test:theme
# Run affected interactions and visually review any changed screenshots.
node scripts/local-vd3.mjs restore
```

The script changes only ignored local files and the installed package symlink.
Do not install dependencies while staged. Restore before release; keep registry
pins and the lockfile committed. Set VD3_SOURCE to use another library checkout.
Button and Accordion examples are real SFCs under src/examples; their displayed
source is imported with ?raw, so the displayed code is typechecked and rendered.
After changing searchable page content, run pnpm search:refresh and test:content.
