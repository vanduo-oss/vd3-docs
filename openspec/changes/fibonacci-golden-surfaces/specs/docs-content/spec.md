# docs-content

## MODIFIED Requirements

### Requirement: Seemore glass and surfaces effects pages

`/effects/glass` MUST document Seemore Glass Fibonacci strength steps and demos staged on package `.vd-surface-*` backdrops, including the golden-angle rim sheen (`137.508deg`) and the modifiers `.vd-glass-caustic` and `.vd-glass-obsidian`. `/effects/surfaces` MUST document `.vd-surface` variants — the original six plus `.vd-surface-phi-radial`, `.vd-surface-golden-wave`, `.vd-surface-fib-lattice`, `.vd-surface-golden-prism`, `.vd-surface-phyllotaxis`, `.vd-surface-spiral`, `.vd-surface-vortex`, and `.vd-surface-caustic` — and intensity modifiers `.vd-surface-2`, `.vd-surface-3`, `.vd-surface-5`, `.vd-surface-8`, and `.vd-surface-13`. It MUST show `useSurface` with `[data-surface-drift]` and `[data-surface-parallax]`, and copy-paste snippets MUST use those class names. The page MUST be registered under Effects in `nav.ts`. The homepage MUST include a Seemore Glass story section with a CTA to `/effects/glass`.

#### Scenario: glass and surfaces routes exist

- **GIVEN** `src/nav.ts` and the effects pages
- **WHEN** Effects sections and demos are inspected
- **THEN** `/effects/glass` shows Fibonacci glass steps on surfaces, including caustic and obsidian, and `/effects/surfaces` documents the eight Fibonacci variants, the φ intensity steps, and `useSurface`
