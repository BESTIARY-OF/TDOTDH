# Repository development workflow

## Version-control discipline

- Treat the repository history as part of the deliverable, not as an afterthought.
- Before a major refactor or risky feature, inspect `git status`, create a checkpoint commit or branch, and record the baseline.
- Commit each coherent feature or fix atomically as soon as it is verified. Do not allow a long development effort to accumulate as one uncommitted working-tree change.
- Before handing work back, verify the changed files are represented in commits and report the commit or branch explicitly.
- Never silently stage, delete, overwrite, reset, or restore unrelated user work. Resolve mixed staged/unstaged states deliberately and preserve existing changes.

## Verification discipline

- For web applications, test both the worker/core logic and the running local app after refresh.
- Keep cache-busting versions, syntax checks, and runtime checks aligned with the committed code.
- When performance work changes data loading or rendering, test with a realistically large saved dataset before presenting the result.

## Qadence meta-round-robin

The project maintains a ten-station train route for work above any individual feature sprint. A complete route visits these stations in order:

1. `cards-of/` — ownership, deal order, card IDs, and provenance.
2. `decks-of/` — held, used, and borrowed deck registries.
3. `maps-of/` — solved arrangements and immutable starting coordinates.
4. `models-of/` — lenses, identities, centroids, and overlays.
5. `bestiary-of/` — permutation and transformation logic.
6. Agent continuity — durable session IDs, assignments, receipts, and resumability.
7. Privacy scribe — public claims versus private evidence.
8. Deployment boundaries — staging, devline, and browser/LAN handoff.
9. Performance observability — bank size, payloads, render bounds, hydration, and heap pressure.
10. Atomic history — focused commits, feature branches, and promotion gates.

Each completed route is one meta-round-robin turn. A route may audit or make narrowly scoped documentation/schema changes, but it must not silently alter live staging or substitute meta-work for an active crash-safety gate. When subagents become idle, the next route turn should be recorded rather than assumed to continue invisibly.
