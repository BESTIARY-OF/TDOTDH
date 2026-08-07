# Agent continuity ledger

This file is the durable continuity record for the ten-station train model. It is deliberately separate from live harness state: a Codex roster can disappear or be compacted, but a missing durable identity must not be silently renamed, reassigned, or treated as alive.

The machine-readable ledger is [data/agent-continuity.json](data/agent-continuity.json).

## Non-negotiable lifecycle rules

1. A card, name, path, and durable session identity are immutable once dealt.
2. If a durable thread is absent from the harness, record it as unavailable or unverified; do not promote the principal to that identity.
3. A replacement must receive a new name, card, path, and session ID. It may inherit a station domain only through an explicit replacement event.
4. Roster changes require a dated lifecycle event with old status, new status, reason, and operator.
5. The orange and blue trains visit all ten stations; they must report missing or unverified stations instead of silently skipping them.

GOODALL and MENDEL are recorded as the original durable identities for stations 1 and 2. Their physical card provenance is preserved even though their original harness threads are currently unavailable. Their identities must not be reused.

This ledger cannot compel the Codex harness to retain a thread. It does provide the durable evidence needed to detect agenticide and prevent continuity fiction after a roster change.
