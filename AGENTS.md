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
