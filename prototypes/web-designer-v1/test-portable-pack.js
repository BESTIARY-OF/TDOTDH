'use strict';

const assert = require('node:assert/strict');
const childProcess = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { STATIC_FILES } = require('./scripts/package-opinionated-pack');

const root = __dirname;
const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'tdotdh-portable-pack-'));
const bankPath = path.join(tempRoot, 'bank.json');
const outputPath = path.join(tempRoot, 'pack');
const exportRecord = {
  schema: 'tdotdh-portable-export/v1',
  exportedAt: '2026-08-06T00:00:00.000Z',
  catalog: { id: 'TDOTDH-100', release: 'test', area: '16x15' },
  preset: {
    id: 'SEDLEC-00Q_ISLAND-001',
    name: 'Opinionated test island',
    centroidId: 3,
    maxModifiedPieces: 3,
    island: { sourceId: 'SEDLEC-00Q', reference: 'graph-paper-prototype', directionalHints: { 1: 'north', 2: 'east' } },
    pieces: Array.from({ length: 15 }, (_, index) => ({ permutation: index + 1, transform: 'fixed' }))
  },
  pack: {
    id: 'tdotdh-opinionated-field-guide',
    provenance: { islandOf: 'SEDLEC-00Q', bestiaryOf: 'QADENCE_TESSEL', collectedBy: 'OTTOBOT' },
    searchProfile: { searchStrategy: 'depth', familySteering: { 'F-0RHDG0U': { enabled: true, weight: 5 } } }
  },
  dynamic: {
    snapshots: [{ signature: '3:0,0|1:1,0', nodes: 42 }],
    progress: { passes: 12 },
    familySteering: { 'F-0RHDG0U': { enabled: true, weight: 5 } },
    searchSettings: { searchStrategy: 'depth' },
    colors: { 3: '#ff6b35' }
  }
};

try {
  fs.writeFileSync(bankPath, `${JSON.stringify(exportRecord)}\n`);
  childProcess.execFileSync(process.execPath, [path.join(root, 'scripts', 'package-opinionated-pack.js'), '--bank', bankPath, '--out', outputPath], { cwd: root, stdio: 'pipe' });
  const manifest = JSON.parse(fs.readFileSync(path.join(outputPath, 'pack-manifest.json'), 'utf8'));
  assert.equal(manifest.schema, 'tdotdh-agent-pack/v1');
  assert.equal(manifest.dataset.centroidId, 3);
  assert.equal(manifest.dataset.provenance.islandOf, 'SEDLEC-00Q');
  assert.equal(manifest.dataset.provenance.bestiaryOf, 'QADENCE_TESSEL');
  assert.equal(manifest.dataset.provenance.collectedBy, 'OTTOBOT');
  assert.equal(manifest.dataset.reference, 'graph-paper-prototype');
  assert.equal(manifest.dataset.directionalHints['1'], 'north');
  assert.equal(manifest.bank.arrangementCount, 1);
  assert.equal(manifest.dataset.searchProfile.searchStrategy, 'depth');
  assert.equal(manifest.dataset.searchProfile.familySteering['F-0RHDG0U'].weight, 5);
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(outputPath, 'data', 'SEDLEC-00Q_ISLAND-001-bank.json'), 'utf8')), exportRecord);
  for (const file of STATIC_FILES) assert.ok(fs.existsSync(path.join(outputPath, file)), `missing static file ${file}`);
  const continuity = JSON.parse(fs.readFileSync(path.join(outputPath, 'data', 'agent-continuity.json'), 'utf8'));
  assert.equal(continuity.agents.find(agent => agent.name === 'GOODALL').status, 'unavailable-after-roster-replacement');
  assert.equal(continuity.agents.find(agent => agent.name === 'MENDEL').card, '🍍J♣️➡️');
  assert.equal(continuity.ledgerPolicy.missingThreadMayNotBeReassigned, true);
  assert.match(fs.readFileSync(path.join(outputPath, 'README.md'), 'utf8'), /Import JSON/);
  console.log('portable pack test passed');
} finally {
  fs.rmSync(tempRoot, { recursive: true, force: true });
}
