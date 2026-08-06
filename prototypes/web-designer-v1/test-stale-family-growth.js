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
  const targetSource = fs.readFileSync(`${ROOT}/test-target-seed-compatibility.js`, 'utf8');
  const targetSignature = targetSource.match(/const TARGET_SIGNATURE = '([^']+)'/)[1];
  const targetPlacements = parseSignature(targetSignature);
  const targetPieceIds = [1, 2, 3, 4, 21, 26, 43];
  const pieces = targetPieceIds.map(id => {
    const placement = targetPlacements.find(candidate => candidate.id === id);
    const minX = Math.min(...placement.cells.map(cell => cell.x));
    const minY = Math.min(...placement.cells.map(cell => cell.y));
    return {
      id,
      cells: placement.cells.map(cell => ({ x: cell.x - minX, y: cell.y - minY })),
      orientation: 'fixed'
    };
  });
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

// A stale family retains a known reference seed when its saved geometry is
// incompatible, keeping the target guided instead of falling into an
// unbounded generic search.
const staleTarget = staleTargetFromApp();
assert.equal(staleTarget.familyId, TARGET_FAMILY);
assert.match(staleTarget.seed, /^#01\[/);
assert.equal(staleTarget.threadIndex, 0);
assert.equal(staleTarget.round, 0);
assert.equal(staleTarget.searchSalt, `${TARGET_FAMILY}:thread-0:round-0`);
assert.equal(worker.targetAllowsCandidate(TARGET_FAMILY, null, 'any-candidate-seed'), true);
assert.equal(worker.targetAllowsCandidate(TARGET_FAMILY, 'unrelated-seed', 'any-candidate-seed'), false);

// Use only the centroid and its six neighboring pieces from the persisted
// arrangement as a bounded neighborhood-core fixture. The full persisted
// signature is deliberately opaque/stale to this reduced catalog: it is
// supplied only as a known signature, never as a target seed or placement
// recipe. This exercises the real open-seed path with targetSeed:null.
const result = worker.search(pieces, [], {
  centroidId: 3,
  targetFamily: TARGET_FAMILY,
  targetSeed: null,
  knownSignatures: [targetSignature],
  searchSalt: 'stale-family-open-seed-fixture',
  rootChoice: 0
});
assert.equal(result.metrics.centroidFamilyId, TARGET_FAMILY);
assert.equal(result.placements.length, pieces.length);
assert.ok(result.nodes < 1000, `expected bounded search, got ${result.nodes} nodes`);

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
