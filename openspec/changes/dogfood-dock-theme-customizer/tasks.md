# Tasks — Dogfood `variant="studio"`, `Unified | Split` & Brand/Favicon Sync in `vd3-docs`

- [x] 1. Stage updated `@vanduo-oss/vd3` v1.9.3 build into `vd3-docs` via `scripts/local-vd3.mjs` and update `VD3_COMPOSABLE_MODULES` (`42`).
- [x] 2. Wire `Vd3Mark.vue`, `src/styles/docs.css`, and `src/lib/vd3-favicon.ts` to `--vd-brand-*` / `useThemeFavicon` so Oola dock logo, Hero logo, and tab favicon re-tint live with primary changes.
- [x] 3. Update `src/stores/theme.ts` and `src/overlays/VdThemeCustomizer.vue` to run `variant="studio"` (`Full` default) with persisted `Unified | Split` primary mode (`Split` default: `Light = Black`, `Dark = Cyan`) and all 5 studio controls.
- [x] 4. Promote "Studio Unfold" to the top of `src/pages/components/ThemeCustomizer.vue`, update `ThemeCustomizerGuide.vue`, and add the v1.9.3 entries to `src/pages/changelog.vue`.
- [x] 5. Update unit and Playwright E2E tests and verify live on `http://127.0.0.1:5173/`.
