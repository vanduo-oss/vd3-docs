# Changelog

`@vanduo-oss/vd3-docs` is the **private** documentation site for the vd3 line.
It is not published to npm and keeps no package release history of its own.

## 2.0.2 — 2026-12-12

### Changed

- Docs site version is 2.0.2. The landing badge reads it from `package.json`.
- `pnpm dev` serves the same `.md`, `/llms.txt`, and `/llms-full.txt` routes as production, and **Open .md** is available while developing.
- **Copy as Markdown** and **Open .md** sit on the same row as each page title.
- Demo controls use `.demo-control-row` (13px gap, ring offset kept). `pnpm run test:spacing` fails when two demo buttons on the same row have less than 8px of clear air.

## 2.0.1 — 2026-12-11

### Changed

- Dogfood published `@vanduo-oss/vd3-charts@2.0.1`: pin the dependency to `2.0.1` and resolve the registry tarball in the lockfile. Docs version bumped to 2.0.1.
- `/canvas/charts`: new "Adaptive Layout & Data Correctness (v2.0.1)" section dogfooding the stress-audit fixes live — multi-series null gaps with `connectNulls: false`, ordinal labels staying categorical, crowded X-tick auto-fit, adaptive margins for wide Y labels and the title+legend row, explicit `palette` winning over CSS `--vd-chart-N` tokens, two-way legend toggle ("No data" while hidden), pruned data labels with negatives below bars, and funnel stage-label contrast. Component API table rows updated for 2.0.1 semantics, plus a "v2.0.1 Hardening" code snippet.
- `/changelog`: new `charts-2-0-1` card marked Latest now that 2.0.1 is on npm; `charts-2-0-0` loses the Latest badge. Unit specs updated (`VD_CHARTS_VERSION` 2.0.1, changelog cards).
- Guides: `@vanduo-oss/vd3-charts@2.0.1` pin in Production Best Practices and "dogfood 2.0.1" in the ecosystem overview (vd3 and vd3-flowchart stay at 2.0.0). Home and docs-landing version badges pick up 2.0.1 automatically via `__VD3_CHARTS_VERSION__`.

## 1.10.0 — 2026-12-04

### Changed

- Unified Fibonacci elevation, shadow, and glass surface hierarchy across Light and Dark modes (`--vd-shadow-sm/md/lg/xl/2xl`), removing Dark-mode flat-outline overrides on cards, landing panels, and footer.
- Synced reusable shell from `vd3-docs-template@1.1.0`: unified all "above-all" floating chrome & overlays (4-edge directional Oola Site Dock, Global Search, Theme Studio, Modals, mobile sidebar, error toast) on `--docs-shadow-float`, unified Light-mode obsidian glass (`88%`) across Oola Site Dock and Theme Studio, fixed Light-mode site dock ink contrast, elevated `.about-header` / `.changelog-header` / `.version-card`, removed brittle `data-doc-tab` glow suppression, and refined Level 0 `GuideLinkCards` with unclipped badges.
- Normalized `#docs-view` `.demo-card` containers (removing redundant `.vd-card-glow` from static wrappers while restoring explicit glow demos on `/components/card` and `/core/shadows-glow`), unified Home CTA `.vd-btn-ink` hover coloring with `Getting Started` (`var(--vd-color-primary)`), unified `.home-glass-panel` shadows, framed `/cbun` previews and `/about` prose in consistent Level 1 containers, and gave `/changelog` sticky column headers explicit opaque card backgrounds and `--vd-shadow-lg` pinned elevation.

## 1.9.5 — 2026-11-30

### Changed

- Pin `@vanduo-oss/vd3@1.9.5` for Theme Studio WAAPI motion, glass presets, size persistence, and four-edge dock placement. Charts stay at `@vanduo-oss/vd3-charts@1.2.1` and flowchart at `@vanduo-oss/vd3-flowchart@1.6.1`.
- Mark v1.9.5 Latest on `/changelog` and update the home, docs landing, and production-guide dogfood badges from 1.9.3.

## 1.9.4 — 2026-11-29

### Changed

- Document Fibonacci and golden-ratio surfaces (eight variants, intensity steps `.vd-surface-2|3|5|8|13`, `useSurface`) and Seemore Glass phi upgrades (137.508° sheen, `.vd-glass-caustic`, `.vd-glass-obsidian`) on `/effects/surfaces` and `/effects/glass`.
- On `/effects/glass`, remove the separate “Hero — live Surface + Glass” section and put the backdrop switcher on the Fibonacci strength explorer, so one preview changes both the glass step and the Surface behind it.
- Pin `@vanduo-oss/vd3@1.9.4` for Fibonacci surfaces, Seemore Glass phi upgrades, and Theme Studio narrow-layout and neutral-hover fixes. Charts stay at `@vanduo-oss/vd3-charts@1.2.1` and flowchart at `@vanduo-oss/vd3-flowchart@1.6.1`.
- Adopt `@vanduo-oss/vd3@1.9.3`, `@vanduo-oss/vd3-charts@1.2.1`, and `@vanduo-oss/vd3-flowchart@1.6.1`: Theme Studio unfold, `VdColorRosette`, unified/split primaries, dock tint, docs landing badge, and a 67-component catalog.
- Adopt `@vanduo-oss/vd3@1.9.2`: Golden Ratio (`1.618:1`) landscape modal proportions and Fibonacci width ladder (`377px` / `610px` / `987px` / `1280px` + `size="2xl"` 95% viewport golden tier), viewport-bounded height with internal body scroll and `overscroll-behavior: contain`, stable tab sizing without height jumping (`stableHeight` default `true` + CSS Grid tab stacking), immediate `144ms` Fibonacci fade-out on close, and dark-mode glass token inheritance.
- Redesign the `/components/modal` demos with a `2xl` Workspace Studio, generous Fibonacci spacing across modal headers/badges/tabs, a streamlined Live Glass Studio that updates `--vd-glass-*` tokens in real time, and `v1.9.2` changelog and version updates.

## [1.9.1] - 2026-11-14

### Changed

- Adopt `@vanduo-oss/vd3@1.9.1`: full 17-hue Fibonacci palette scales with crimson `20deg` red/danger and >= 4.5:1 fill contrast, `VdThemeCustomizer` 3×2 neutral grid and swatch sync, and `VdDock` `data-motion="off"` centering fix.
- Remove the temporary `vd3 1.9.0` dock centering override in `src/styles/docs.css` and update package version references and changelog entries to `v1.9.1`.

## [1.8.0] - 2026-11-09

### Added

- **Motion Foundation Page** (`/core/motion`): Interactive Fibonacci duration ladder (`55ms` to `987ms`), golden easing curves comparison (`--vd-ease-out`, `--vd-ease-in`, `--vd-ease-in-out`, `--vd-ease-linear`), `<VdExpandTransition>` live adaptive sizing demo, `<VdTransition>` presets sandbox, and live Motion mode selector (`auto`, `full`, `reduce`, `off`).
- E2E Playwright test suite (`tests/e2e/motion.spec.ts`) validating motion mode switching, attribute state, duration ladders, and expand/collapse transitions.

### Changed

- Adopt `@vanduo-oss/vd3@1.9.0` with the built-in Fibonacci motion system: unfoldable components (`VdAccordion`, `VdCodeSnippet`, `VdTree`, `VdNavbar`, `VdModal`, `VdOffcanvas`, `VdSidenav`, `VdTabs`, `VdAlert`, `VdChip`) now transition smoothly by default.
- Document `:animated` prop across Accordion, Alert, Chip, Modal, Offcanvas, Sidenav, Tabs, Tree, and CodeSnippet reference pages.
- Add Fibonacci motion sections and token reference tables to `Fibonacci.vue`, `CssVariables.vue`, and `Accessibility.vue`.
- Updated catalog constants (`66` component exports, `41` composable modules).
- Refreshed canonical search index with the new `/core/motion` route.
- Removed unused `animejs` dependency from `package.json`.
- **Dock 4-corner waypoint morph.** The dock demo and playground morph through a square waypoint at 377ms shrink and 610ms grow, anchored on the shared corner of the two edges.
- **Motion page layout repair.** The Motion foundation page uses real vd3 layout classes, a query container for the easing demo, and a neutral surface for the live motion controls so the duration ladder, easing tracks, and mode switcher stay readable.

## Unreleased

### Changed

- Note on the typography page that text fonts leave the package in v1.8.2, and
  document that release on the changelog page.
- Remove docs-only surface motion toggles and autoplay from the Glass and
  Surfaces pages so demos show the static surfaces shipped in `@vanduo-oss/vd3`.
- Rework the Scrollspy sidebar demo geometry and active-link styling so all
  four sections can be scrolled and highlighted inside the demo container.
- Self-host the Zen Dots display face used by the dock, home, and About
  wordmarks, and drop the unused Roboto, Noto Sans, and Inter font rules.
- Stop underlining `vd-*` component links under the prose-link rule, and make
  the Sidenav demo's active item interactive.
- Rewrite the First Layout guide as a step-by-step walkthrough with an app
  shell, layout recipes, and common pitfalls. Fix the Fibonacci guide's layout
  demo, which stacked every column at full width.
- Grid System: add a 12-column basics card and a live breakpoint badge, correct
  the container widths, and remove the whole-document Fibonacci switch, which
  reflowed the docs shell. Golden Ratio: correct the φ type-scale labels and
  the spacing-token names.
- Correct accessibility and default-value claims on the Scrollspy, Datepicker,
  Offcanvas, and Sidenav pages, and clear the moderate audit findings with
  `fast-uri`, `glob`, and `minimatch` overrides.
- Dogfood `@vanduo-oss/vd3@1.8.1` with `VdImageBox` gallery layouts (`grid`, `masonry`,
  `bento`, `filmstrip`), `useImageBox` lightbox navigation, OolaDock parity (`brandSpin`,
  `itemLayout="auto"`), `@layer vd3` Tailwind CSS / Nuxt UI coexistence guide, expanded
  Security guide, completed component API/accessibility references, and refreshed search index.
- Dogfood `@vanduo-oss/vd3@1.8.0` with atomic layer parity, live Vue atom showcases,
  corrected snippet tabs (`:vue`), updated guides, and refreshed search index.

The user-facing release history of the packages this site documents —
[`@vanduo-oss/vd3`](https://www.npmjs.com/package/@vanduo-oss/vd3),
[`@vanduo-oss/vd3-charts`](https://www.npmjs.com/package/@vanduo-oss/vd3-charts),
and
[`@vanduo-oss/vd3-flowchart`](https://www.npmjs.com/package/@vanduo-oss/vd3-flowchart)
— is rendered on the site's [`/changelog`](src/pages/changelog.vue) page.
Canvas widgets come from the published charts and flowchart packages, not a
Labs sibling. Each package's authoritative changelog lives in its own
repository.
