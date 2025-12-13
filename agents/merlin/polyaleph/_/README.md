Polyaleph agent nucleus (minimal)

Purpose
- This folder is the nucleus for the Polyaleph sub-agent. It intentionally
  contains only agent-facing metadata and boot instructions. Production
  project-language code should live under `projects/TDOTDH/` to keep
  agent nuclei small and stable.

Boot / usage
- To boot Polyaleph workspace (non-destructive): open the workspace file
  `../polyaleph.comb-browser.code-workspace` using the parent's opener
  script: `npm --prefix "agents/merlin" run open:polyaleph`.

Telemetry
- The parent agent monitors `agents/merlin/standards/workspace-snapshots/*-vgm9-telemetry.json`.

Migration note
- I will perform non-destructive copies when relocating project code and
  will not delete originals until you confirm verification.
