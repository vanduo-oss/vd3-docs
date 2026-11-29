# Dogfood `variant="studio"` & Brand/Favicon Sync in `vd3-docs` — Design

## Site-Dock Studio, `Split` Primary Default & Temporary Page Previews

- `VdSiteDock` (`src/overlays/VdThemeCustomizer.vue`) mounts `VdThemeCustomizer` with `variant="studio"` (`studioSize="full"` default), `primaryMode` bound to `useThemeStore` (first-visit default `"split"` with `Light = Black` and `Dark = Cyan`), and `:favicon` bound to `vd3FaviconOptions` (`buildVd3FaviconSvg` using the 9-circle `Vd3Mark` geometry).
- Motion stays `"auto"` on first visit so standard OS visitors see full Fibonacci animations while OS `prefers-reduced-motion: reduce` is honored until the visitor explicitly chooses `"full"` in the Studio slider.
- Inline demos on `/components/theme-customizer` ("Studio Unfold" at the top, followed by "Panel variant" and "Swatches variant") mutate live session state without overwriting saved dock preferences on reload.

## Dynamic `Vd3Mark` (Dock + Hero) & Favicon

- `Vd3Mark.vue` replaces hardcoded `#BBFFF8 / #56D4CA / #176E69 / #8BCFCB` attributes with `var(--vd3-mark-lobe-light)`, `var(--vd3-mark-lobe-mid)`, `var(--vd3-mark-lobe-dark)`, `var(--vd3-mark-ring)`, and `var(--vd3-mark-stroke)`.
- In `docs.css`, those variables bind to `--vd-brand-lobe-light` / `--vd-brand-lobe-mid` / `--vd-brand-lobe-dark` / `--vd-brand-ring` (preserving the signature pearl-mint lockup palette for `cyan` and crisp monochrome/pearl accents for `black`, while shifting dynamically to every other selected or hovered primary hue in both `VdSiteDock` and the homepage Hero!).
