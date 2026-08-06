# TDOTDH portable state export

The browser keeps two different kinds of state:

- **Static class data** lives in the application release: the TDOTDH catalog
  representatives and the solver/renderer code. The preset only identifies the
  catalog release and records the selected permutation identities and transforms.
- **Dynamic instance data** lives in the active preset record in localStorage:
  compact arrangement signatures, search progress, placement hints/locks,
  family steering, search settings, and display colors. Families are derived
  from arrangement signatures and are not exported as a second index.

The app's portable transfer uses `tdotdh-portable-export/v1`. It can contain
only the static preset definition, or the same definition plus the optional
dynamic bank. Import replaces the matching preset ID and activates it; a static
export intentionally starts with an empty arrangement bank.

## Transfer workflow

1. Install the same or newer Field Guide release on the target machine.
2. Export either **Preset only** or **Preset + bank** from the Method view.
3. Import the JSON file on the target machine.
4. The target resolves the catalog from the release named by `catalog.id` and
   `catalog.release`; it does not trust shape geometry from the dynamic bank.
5. Reloading is safe: the active preset record is the canonical store and the
   old standalone localStorage keys remain read-only migration fallbacks.

`Preset + bank` carries normalized signatures rather than full placement arrays.
This keeps the file small and avoids storing the same 135-cell arrangement twice.
The signature is decoded using the same current preset identities and therefore
must not be imported into a release with a different catalog or transform model.

## Migration notes

- `tdotdh-bestiary-presets-v1` is the canonical local store.
- `tdotdh-bestiary-snapshots-v5`, the standalone search-progress key, and the
  standalone preference/lock/steering keys are legacy fallbacks only. A normal
  load migrates them into the active preset record; exports never include those
  duplicate stores.
- A future catalog change must increment the catalog release and reject or
  explicitly migrate incompatible signatures. Never silently reinterpret a
  permutation number.
- Imported dynamic progress is an observed lower bound unless `progress.exact`
  is true. It is not a claim that the target machine has visited the same worker
  nodes.

## Shape of the manifest

See `portable-export-v1.schema.json` for machine validation. The important
boundary is:

```json
{
  "schema": "tdotdh-portable-export/v1",
  "catalog": { "id": "TDOTDH-100", "release": "bestiary-of/TDOTDH@..." },
  "preset": {
    "id": "SEDLEC-00Q_ISLAND-001",
    "name": "The Opinionated Set",
    "centroidId": 3,
    "pieces": [{ "permutation": 3, "transform": "fixed" }]
  },
  "dynamic": {
    "snapshots": [{ "signature": "...", "nodes": 0 }],
    "progress": { "totalNodes": 0, "completedPasses": 0, "exact": false },
    "positionPreferences": {},
    "positionLocks": {},
    "familySteering": {},
    "searchSettings": {},
    "colors": { "3": "#d87056" }
  }
}
```
