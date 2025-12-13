Merlin Agent — Disk Model and Naming Conventions
===============================================

Purpose
- This document defines the authoritative disk model for `Merlin` and its
  sub-agents, including where agent nuclei live, where project-language code
  should reside, naming conventions, persona rules, and migration policy.

Canonical layout
- `agents/<parent>/<agent>/` → agent nucleus (minimal). Nucleus contains:
  - `_/` (nucleus metadata, README)
  - `_/.github/copilot-instructions.md` (agent instructions)
  - workspace file(s) for launching the agent's dev workspace
  - lightweight telemetry hooks (tasks, scripts)

- `projects/<classification>/<project>/` → project-language code and implementation.
  Examples used here: `projects/implementations/<name>` for production-ready
  implementations; `projects/prototypes/` for prototype code.

Naming rules
- Agent nucleus names MUST follow VGM9 semantics and be short (e.g., `polyaleph`).
- Project folders may include descriptive suffixes (e.g., `-comb-browser`) but
  SHALL NOT be placed under `agents/`.

Persona rules
- Repo-local `user.name`/`user.email` is controlled by the parent agent for
  non-sub-agent work. Sub-agent personas (e.g., `polyaleph0.merlin0`) are only
  enabled when the sub-agent is explicitly booted by a human via the nucleus
  boot procedure (see nucleus README).

Migration policy
- All migrations are non-destructive by default: files are copied to the
  canonical `projects/` location and verified. Deletions or renames of
  original artifacts require an explicit approval file in
  `agents/merlin/.messages/approvals/` before execution.

Telemetry & supervisor
- Parent supervisor persists monitor tasks to `agents/merlin/standards/monitor-tasks.json`.
- Sub-agent telemetry lives in `agents/merlin/standards/workspace-snapshots/` as JSON.

Change control
- Any destructive operation (rename, delete, history rewrite) MUST be accompanied
  by a signed approval file per the approvals README. The supervisor will refuse
  to execute destructive tasks without approval.
