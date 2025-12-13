Bootstrapping Polyaleph persona

Purpose
- Document how to activate the `polyaleph0.merlin0` git persona for Polyaleph's workspace so future commits are authored as Polyaleph.

When to run
- Run these steps only inside the Polyaleph workspace before making commits as Polyaleph.

How to boot Polyaleph persona (recommended)
1. From the top-level workspace, run the `set_git_persona` npm helper included in `agents/merlin`.

Example (run from workspace root):

```
npm --prefix "agents/merlin" run git:set-persona -- "polyaleph0.merlin0" "polyaleph0.merlin0@theseus.wordgarden.dev" "C:/Users/victorb/code/wg/DSSCC/projects/TDOTDH/agents/merlin-comb-browser"
```

Notes
- Do not run the above unless you intend the next commits to be authored as Polyaleph.
- By default (now), the repo-local persona is `Merlin0.3 <merlin0@theseus.wordgarden.dev>` so maintenance work should be under Merlin until Polyaleph is explicitly booted.
