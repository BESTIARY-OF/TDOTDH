# Portable opinionated field-guide pack

This milestone defines the handoff boundary for another agent or another machine:

| Layer | Contents | Role |
| --- | --- | --- |
| Island source | `island-of/SEDLEC-00Q` | The authoritative 15-piece opinionated set, graph-paper reference, and directional hints |
| Static class layer | `index.html`, app scripts, styles, source-shape catalog, and the preset definition | The installable TDOTDH application using that island source |
| Bestiary instance layer | `bestiary-of/QADENCE_TESSEL/of/OTTOBOT` | The phase-space corpus collected by this agent identity: arrangements, progress, steering, settings, and colors |
| Pack manifest | `pack-manifest.json` | Catalog identity, preset identity, centroid, search profile, bank count, and launch/import instructions |
| Continuity ledger | `AGENT_CONTINUITY.md`, `data/agent-continuity.json` | Immutable agent/card identities and explicit missing-thread handling |

## Produce a pack

1. In the running app, choose **Method → Export + bank**. This export is intentionally taken from the hydrated in-memory bank, so it includes arrangements restored from IndexedDB as well as new captures.
2. Save the downloaded JSON.
3. From this directory, run:

```text
npm run package:pack -- --bank C:\path\to\SEDLEC-00Q_ISLAND-001-bank.json --out C:\path\to\tdotdh-opinionated-pack
```

The output directory contains the static app, `data/SEDLEC-00Q_ISLAND-001-bank.json`, `pack-manifest.json`, and a receiving-agent README. Zip that directory for download or copy it to the other machine.

## Install on another machine

From the unpacked directory:

```text
python -m http.server 5174 --bind 0.0.0.0
```

Open `http://127.0.0.1:5174/`, choose **Method → Import JSON**, and select the bank file under `data/`. Reload once after import. The receiving agent can then use the app through its own browser tooling (Playwright, Puppeteer, Firefox remote debugging, or the Codex in-app browser) without needing this Codex session or its local storage.

The pack preserves the opinionated centroid (`#03` for the current SEDLEC preset), the 15-piece preset identity, the graph-paper reference and directional hints, the saved family weights/reticles, the chosen search strategy and bias settings, and the captured arrangement signatures. Its provenance is explicit: the island source is `island-of/SEDLEC-00Q`; the collected corpus is `bestiary-of/QADENCE_TESSEL/of/OTTOBOT`. It does not pretend that a dynamic search bank is source code: the island/app/catalog/preset/guidance are source/class data, while the bestiary bank is agent-specific instance data.

The app's ordinary **Export preset** action remains available for a static-only handoff. Use **Export + bank** when the goal is to show another agent the phase space already explored.
