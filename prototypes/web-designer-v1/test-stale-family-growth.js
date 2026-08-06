const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const ROOT = __dirname;
const TARGET_FAMILY = 'F-0RHDG0U';

function parseSignature(signature) {
  return signature.split('|').map(entry => {
    const separator = entry.indexOf(':');
    return { id: Number(entry.slice(0, separator)), cells: entry.slice(separator + 1).split(';').map(cell => {
      const [x, y] = cell.split(',').map(Number);
      return { x, y };
    }) };
  });
}

function workerInspector() {
  const appSource = fs.readFileSync(`${ROOT}/app.js`, 'utf8');
  const shapes = vm.runInNewContext(`(${appSource.match(/const SOURCE_SHAPES = (\{[\s\S]*?\});\r?\n\r?\nconst PRESET_STORAGE_KEY/)[1]})`);
  const locks = { 8: 'flip-x', 40: 'flip-xy', 43: 'flip-x' };
  const pieces = Object.entries(shapes).map(([id, cells]) => ({ id: Number(id), cells: cells.map(([x, y]) => ({ x, y })), orientation: locks[id] || 'fixed' }));
  const targetSource = fs.readFileSync(`${ROOT}/test-target-seed-compatibility.js`, 'utf8');
  const targetSignature = targetSource.match(/const TARGET_SIGNATURE = '([^']+)'/)[1];
  const context = { self: { postMessage() {} }, postMessage() {} };
  const workerSource = `${fs.readFileSync(`${ROOT}/search-worker.js`, 'utf8')}\nself.__inspect = { search, fieldMetrics, arrangementSignature, targetAllowsCandidate };`;
  vm.runInNewContext(workerSource, context);
  return { pieces, targetSignature, worker: context.self.__inspect };
}

function staleTargetFromApp() {
  const source = fs.readFileSync(`${ROOT}/app.js`, 'utf8');
  const start = source.indexOf('function nextFamilySteeringTarget');
  const end = source.indexOf('function defaultPieceColor', start);
  const context = {
    app: {
      familySteering: new Map([[TARGET_FAMILY, { enabled: true, weight: 5 }]]),
      familySteeringPass: 0,
      snapshots: [{ metrics: { centroidFamilyId: TARGET_FAMILY, centroidSeed: 'stale-seed' } }]
    },
    familySteeringEntries: () => [{ familyId: TARGET_FAMILY, threads: 5 }],
    snapshotMetrics: snapshot => snapshot.metrics,
    snapshotCompatibleForSearch: () => false
  };
  vm.runInNewContext(`${source.slice(start, end)}\nthis.__target = nextFamilySteeringTarget;`, context);
  return context.__target([[TARGET_FAMILY, context.app.snapshots]]);
}

const { pieces, targetSignature, worker } = workerInspector();
const targetSeed = worker.fieldMetrics(parseSignature(targetSignature), 3).centroidSeed;

// A stale family has no usable target seed, but its family target must remain
// searchable instead of rejecting every first-ring candidate.
assert.deepEqual(JSON.parse(JSON.stringify(staleTargetFromApp())), {
  familyId: TARGET_FAMILY,
  seed: null,
  threadIndex: 0,
  round: 0,
  searchSalt: `${TARGET_FAMILY}:thread-0:round-0`
});
assert.equal(worker.targetAllowsCandidate(TARGET_FAMILY, null, targetSeed), true);
assert.equal(worker.targetAllowsCandidate(TARGET_FAMILY, 'unrelated-seed', targetSeed), false);

// Use the deterministic known seed to produce a new member of the same family
// quickly, then model the app's signature bank: one novel result grows the
// family, and receiving that same worker result again does not grow it twice.
const result = worker.search(pieces, [TARGET_FAMILY], {
  centroidId: 3,
  targetFamily: TARGET_FAMILY,
  targetSeed,
  knownSignatures: [targetSignature],
  searchSalt: 'stale-family-growth-fixture',
  rootChoice: 0
});
assert.equal(result.metrics.centroidFamilyId, TARGET_FAMILY);

const bank = new Map([[targetSignature, TARGET_FAMILY]]);
function capture(placements) {
  const signature = worker.arrangementSignature(placements);
  if (bank.has(signature)) return false;
  bank.set(signature, worker.fieldMetrics(placements, 3).centroidFamilyId);
  return true;
}

assert.equal(capture(result.placements), true);
assert.equal([...bank.values()].filter(familyId => familyId === TARGET_FAMILY).length, 2);
assert.equal(capture(result.placements), false);
assert.equal([...bank.values()].filter(familyId => familyId === TARGET_FAMILY).length, 2);
console.log('stale family growth and duplicate-result dedupe passed');
