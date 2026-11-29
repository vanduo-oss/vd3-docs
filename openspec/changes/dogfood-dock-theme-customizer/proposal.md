# Dogfood `VdThemeCustomizer` `variant="studio"`, `Unified | Split` Scope & Brand/Favicon Sync in `vd3-docs`

## Why

`@vanduo-oss/vd3` v1.9.3 introduces `VdThemeCustomizer` `variant="studio"` ("Studio Unfold" with `Full` XL and `Compact` modes, single-surface continuous dock-pill swing -> studio morph), `PrimaryColorMode` (`"unified" | "split"`), `useThemeFavicon()`, `--vd-brand-*` tokens, and 24 primary / 12 neutral scales.

`vd3-docs` should dogfood every piece of this surface:
1. Run `variant="studio"` (`studioSize="full"` default) in `VdSiteDock` (`src/overlays/VdThemeCustomizer.vue`) with `:favicon` wired to `vd3-favicon.ts` so `<link rel="icon">`, `VdSiteDock`'s `Vd3BrandMark`, and the homepage Hero `Vd3Mark` all shift primary colors live (including hover previews).
2. Expose the `Unified | Split` switch defaulted to `Split` (`Light = Black`, `Dark = Cyan`) so visitors immediately see both schemes' colors and can switch to `Unified` in one click.
3. Promote **"Studio Unfold"** to the top of `/components/theme-customizer` and mirror the v1.9.3 release notes on `/changelog`.

## What Changes

- `src/overlays/VdThemeCustomizer.vue` wraps `VdThemeCustomizer` with `variant="studio"`, `studio-size="full"`, `:favicon`, and `Unified | Split` primary mode bindings against `useThemeStore`.
- `src/components/Vd3Mark.vue`, `src/styles/docs.css`, and `src/lib/vd3-favicon.ts` consume `--vd-brand-*` / `--vd3-mark-*` tokens and update the 9-circle mark + tab favicon dynamically on primary changes.
- `src/pages/components/ThemeCustomizer.vue`, `src/pages/guides/ThemeCustomizerGuide.vue`, and `src/pages/changelog.vue` (`#vd3-1-9-3`) document `variant="studio"`, `Full | Compact`, `Unified | Split`, `:favicon` / `useThemeFavicon`, and the 24-primary / 12-neutral catalogs.

## Capabilities

### New Capabilities

- _None._

### Modified Capabilities

- `docs-content`: Oola site dock dogfoods `variant="studio"` (`Full` default), `Unified | Split` primary mode, and dynamic brand/favicon sync; `/components/theme-customizer` leads with "Studio Unfold"; `/changelog` documents v1.9.3 additions.
