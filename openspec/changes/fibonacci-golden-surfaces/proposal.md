# Document Fibonacci surfaces and glass upgrades

## Why

`/effects/surfaces` and `/effects/glass` still describe the six original backdrops, intensity steps 3/5/8, and the flat glass sheen. After the library change, those pages would teach the old classes.

## What Changes

- Show the eight new surfaces, steps `.vd-surface-2|3|5|8|13`, focal tokens, recommended glass pairings, and a live `useSurface` example.
- Show `.vd-glass-caustic`, `.vd-glass-obsidian`, and the 137.508° sheen on the glass page, and let the backdrop picker select the new surfaces.
- Catalog composable count becomes 43.

## Capabilities

### New Capabilities

- _None._

### Modified Capabilities

- `docs-content`: Seemore glass and surfaces effects pages.

## Impact

- Docs pages and the catalog constant. No dock overlay or Theme Studio copy changes.

## Non-goals

- No package version bump and no docs production rebuild in this change.
- No edits to the dock overlay or studio neutral behavior.
