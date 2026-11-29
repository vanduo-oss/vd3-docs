# docs-content

## MODIFIED Requirements

### Requirement: Oola chrome dogfoods package swatches, tint, and tooltip delay

Site chrome SHALL consume package APIs rather than local forks: `VdSiteDock` MUST wire tooltips with `useTooltips` (`showDelay`) and `:tint` + `tint-mode="accent"`, and the docs customizer overlay MUST wrap `VdThemeCustomizer` with `variant="studio"` (`Full` default) and `:favicon`, persisting dock choices (including `Unified | Split` primary mode) via `useThemeStore`.

#### Scenario: package APIs drive chrome

- **GIVEN** `VdSiteDock` and the docs theme customizer overlay
- **WHEN** their wiring and dock interactions are inspected
- **THEN** tooltips use `useTooltips` with a show delay, dock tint uses `:tint` + `tint-mode="accent"`, the customizer runs `variant="studio"` with favicon sync, and dock-selected primary, primary mode (`unified | split`), neutral, font, radius, and motion persist across reload while non-dock page demos stay temporary

### Requirement: integration snippets show a bootstrap primary override

Pages that document site bootstrap with `themeDefaults` SHALL show `PRIMARY_DARK` `"green"` in `guides/FrameworkIntegration.vue` and `guides/ProductionBestPractices.vue`, and `PRIMARY_LIGHT` `"black"` / `PRIMARY_DARK` `"green"` in `components/ThemeSwitcher.vue` (distinct from docs' own `cyan` dark default).

#### Scenario: FrameworkIntegration shows a primary override

- **GIVEN** `guides/FrameworkIntegration.vue` after this change
- **WHEN** its bootstrap code snippets are read
- **THEN** `PRIMARY_DARK` is `"green"`

#### Scenario: ThemeSwitcher shows a primary override

- **GIVEN** `components/ThemeSwitcher.vue` after this change
- **WHEN** its bootstrap code snippet is read
- **THEN** `PRIMARY_LIGHT` is `"black"` and `PRIMARY_DARK` is `"green"`

#### Scenario: Extended contract

- **WHEN** the remaining contract for this requirement is applied
- **THEN** the following behavior holds

Generic teaching samples that demonstrate other hues (e.g. violet via `setThemeDefaults`) SHALL remain unchanged.
