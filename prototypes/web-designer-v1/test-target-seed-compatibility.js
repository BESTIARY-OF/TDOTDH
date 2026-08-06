const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const vm = require('node:vm');
const puppeteer = require('puppeteer');

const ROOT = __dirname;
const APP_JS = path.join(ROOT, 'app.js');
const WORKER_JS = path.join(ROOT, 'search-worker.js');
const PRESET_STORAGE_KEY = 'tdotdh-bestiary-presets-v1';
const PRESET_ID = 'SEDLEC-00Q_ISLAND-001';
const LOCKS = { 8: 'flip-x', 40: 'flip-xy', 43: 'flip-x' };
const TARGET_FAMILY = 'F-0RHDG0U';
const TARGET_SIGNATURE = '1:3,7;4,7;5,6;5,7;5,8;6,6;6,7;6,8;7,7|2:10,7;10,8;10,9;11,7;11,8;11,9;12,8;9,8;9,9|3:10,6;7,6;8,5;8,6;8,7;8,8;9,5;9,6;9,7|4:11,6;12,6;12,7;13,5;13,6;13,7;14,6;14,7;15,6|6:0,8;1,8;2,10;2,7;2,8;2,9;3,8;3,9;4,8|8:1,1;2,1;3,1;3,2;4,0;4,1;4,2;5,1;6,1|9:0,3;1,3;2,2;2,3;2,4;3,3;3,4;4,3;4,4|13:5,2;5,3;6,2;7,1;7,2;7,3;8,2;8,3;9,2|21:4,5;5,4;5,5;6,3;6,4;6,5;7,4;7,5;8,4|24:4,11;4,12;5,10;5,11;5,12;5,13;6,12;6,13;7,12|26:10,3;10,4;10,5;11,4;11,5;12,4;12,5;9,3;9,4|40:10,11;7,11;8,10;8,11;9,10;9,11;9,12;9,13;9,14|43:4,9;5,9;6,10;6,11;6,9;7,10;7,8;7,9;8,9|49:0,5;1,4;1,5;1,6;2,5;2,6;3,5;3,6;4,6|97:10,10;11,10;12,10;12,9;13,10;13,8;13,9;14,9;15,9';

function sourceData() {
  const app = fs.readFileSync(APP_JS, 'utf8');
  const shapesMatch = app.match(/const SOURCE_SHAPES = (\{[\s\S]*?\});\r?\n\r?\nconst PRESET_STORAGE_KEY/);
  const fixtureMatch = app.match(/const RECOVERED_SNAPSHOT_DATA = \[\r?\n\s*'([^']+)'/);
  assert.ok(shapesMatch && fixtureMatch, 'source shapes and recovered fixture must remain available');
  return { shapes: vm.runInNewContext(`(${shapesMatch[1]})`), staleSignature: fixtureMatch[1] };
}

function parseSignature(signature) {
  return signature.split('|').map(entry => {
    const separator = entry.indexOf(':');
    return { id: Number(entry.slice(0, separator)), cells: entry.slice(separator + 1).split(';').map(cell => { const [x, y] = cell.split(',').map(Number); return { x, y }; }) };
  });
}

function bounds(cells) {
  return { minX: Math.min(...cells.map(cell => cell.x)), minY: Math.min(...cells.map(cell => cell.y)) };
}

function workerInspector() {
  const context = { self: { postMessage() {} } };
  const source = `${fs.readFileSync(WORKER_JS, 'utf8')}\nself.__inspect = { applyLock, placedCells, centroidSeedInfo, targetSeedBranches, key };`;
  vm.runInNewContext(source, context);
  return context.self.__inspect;
}

function currentPieces(shapes) {
  return Object.entries(shapes).map(([id, cells]) => ({ id: Number(id), cells: cells.map(([x, y]) => ({ x, y })), orientation: LOCKS[id] || 'fixed' }));
}

function assertSeedCompatibility() {
  const { shapes, staleSignature } = sourceData();
  const worker = workerInspector();
  const pieces = currentPieces(shapes);
  const centroidPiece = pieces.find(piece => piece.id === 3);
  const seedOrigin = { x: -2, y: -2 };
  const seedPlacement = { id: 3, origin: seedOrigin, cells: worker.placedCells(centroidPiece, seedOrigin) };
  const seedSet = new Set(seedPlacement.cells.map(cell => worker.key(cell.x, cell.y)));

  const currentPiece43 = pieces.find(piece => piece.id === 43);
  const currentPlacement43 = { id: 43, origin: { x: 2, y: -2 }, cells: worker.placedCells(currentPiece43, { x: 2, y: -2 }) };
  const currentSeed = worker.centroidSeedInfo([seedPlacement, currentPlacement43], 3).seed;
  const currentBranches = worker.targetSeedBranches(pieces, 3, seedPlacement, seedOrigin, seedSet, currentSeed, {}, () => .5);
  assert.equal(currentBranches.length, 1, 'current #43 geometry must reconstruct one seed branch');

  const recovered = parseSignature(staleSignature);
  const recoveredCentroid = recovered.find(placement => placement.id === 3);
  const recoveredBounds = bounds(recoveredCentroid.cells);
  const translated = recovered.map(placement => ({ id: placement.id, cells: placement.cells.map(cell => ({ x: cell.x + (-1 - recoveredBounds.minX), y: cell.y + (-2 - recoveredBounds.minY) })) }));
  const staleSeed = worker.centroidSeedInfo(translated, 3).seed;
  const staleBranches = worker.targetSeedBranches(pieces, 3, seedPlacement, seedOrigin, seedSet, staleSeed, {}, () => .5);
  assert.equal(staleBranches.length, 0, 'stale #43 geometry must be rejected before depth expansion');

  return { currentSeed, staleSeed, currentBranches: currentBranches.length, staleBranches: staleBranches.length };
}

function initialStore(signature) {
  const pieceIds = [49, 43, 13, 26, 3, 4, 97, 9, 1, 21, 2, 6, 8, 24, 40];
  return {
    version: 1,
    activeId: PRESET_ID,
    nextIndex: 2,
    presets: {
      [PRESET_ID]: {
        definition: { id: PRESET_ID, name: 'The Opinionated Set', catalog: 'TDOTDH-100', centroidId: 3, maxModifiedPieces: 3, pieces: pieceIds.map(permutation => ({ permutation, transform: LOCKS[permutation] || 'fixed' })) },
        snapshots: [{ signature, nodes: 1 }],
        progress: { totalNodes: 0, completedPasses: 0 },
        positionPreferences: {},
        positionLocks: {},
        familySteering: {},
        searchSettings: { searchStrategy: 'balanced' },
      },
    },
  };
}

function staticServer() {
  const server = http.createServer((request, response) => {
    const requestPath = new URL(request.url, 'http://127.0.0.1').pathname;
    const relative = requestPath === '/' ? 'index.html' : requestPath.slice(1);
    const filePath = path.resolve(ROOT, relative);
    if (!filePath.startsWith(`${ROOT}${path.sep}`) || !fs.existsSync(filePath)) { response.writeHead(404); response.end('not found'); return; }
    const contentType = path.extname(filePath) === '.js' ? 'text/javascript; charset=utf-8' : 'text/html; charset=utf-8';
    response.writeHead(200, { 'content-type': contentType, 'cache-control': 'no-store' });
    response.end(fs.readFileSync(filePath));
  });
  return new Promise(resolve => server.listen(0, '127.0.0.1', () => resolve({ server, url: `http://127.0.0.1:${server.address().port}/` })));
}

async function assertRuntimeQuarantine(staleSignature) {
  const store = initialStore(staleSignature), { server, url } = await staticServer(), browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] }), page = await browser.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  try {
    await page.goto(url, { waitUntil: 'networkidle2' });
    await page.evaluate((key, value) => localStorage.setItem(key, JSON.stringify(value)), PRESET_STORAGE_KEY, store);
    await page.reload({ waitUntil: 'networkidle2' });
    await page.waitForSelector('.family-tab', { timeout: 15000 });
    const familyLabel = await page.$eval('.family-tab', node => node.getAttribute('aria-label'));
    assert.match(familyLabel, /incompatible saved geometry/, 'stale family should be visibly marked');
    const familyId = familyLabel.match(/^Seed family (.+), \d+ arrangements/)?.[1];
    assert.ok(familyId, `family id should be readable from ${familyLabel}`);
    await page.evaluateOnNewDocument(() => {
      const NativeWorker = window.Worker;
      window.__workerPayloads = [];
      window.Worker = class extends NativeWorker {
        postMessage(message, transfer) { window.__workerPayloads.push({ targetFamily: message.targetFamily, targetSeed: message.targetSeed, searchStrategy: message.searchStrategy }); return super.postMessage(message, transfer); }
      };
    });
    await page.evaluate((key, familyId) => {
      const state = JSON.parse(localStorage.getItem(key)), record = state.presets["SEDLEC-00Q_ISLAND-001"];
      record.familySteering = { [familyId]: { enabled: true, weight: 1 } };
      record.searchSettings = { searchStrategy: 'depth' };
      localStorage.setItem(key, JSON.stringify(state));
    }, PRESET_STORAGE_KEY, familyId);
    await page.reload({ waitUntil: 'networkidle2' });
    await page.click('#solveButton');
    await page.waitForFunction(() => window.__workerPayloads?.length > 0, { timeout: 15000 });
    const payload = await page.evaluate(() => window.__workerPayloads[0]);
    assert.equal(payload.targetFamily, familyId, 'stale family must remain a depth target');
    assert.equal(payload.targetSeed, null, 'stale family must use the open-seed fallback');
    assert.equal(payload.searchStrategy, 'depth', 'search should continue in the requested strategy');
    assert.deepEqual(errors, [], `quarantine must not crash the app: ${errors.join('; ')}`);
    await page.click('#solveButton').catch(() => {});
    return { familyId, payload };
  } finally {
    await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
}

async function assertRuntimeLockWarning() {
  const store = initialStore(TARGET_SIGNATURE), { server, url } = await staticServer(), browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] }), page = await browser.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  try {
    await page.goto(url, { waitUntil: 'networkidle2' });
    await page.evaluate((key, value, familyId) => {
      const state = JSON.parse(JSON.stringify(value)), record = state.presets[state.activeId];
      record.familySteering = { [familyId]: { enabled: true, weight: 1 } };
      record.searchSettings = { searchStrategy: 'depth' };
      // Legacy-shaped lock: no family or geometry context, as inherited locks
      // from an earlier family were stored before context was introduced.
      record.positionLocks = { 43: { dx: 99, dy: 99 } };
      localStorage.setItem(key, JSON.stringify(state));
    }, PRESET_STORAGE_KEY, store, TARGET_FAMILY);
    await page.evaluateOnNewDocument(() => {
      const NativeWorker = window.Worker;
      window.__workerPayloads = [];
      window.Worker = class extends NativeWorker {
        postMessage(message, transfer) { window.__workerPayloads.push({ targetFamily: message.targetFamily, searchStrategy: message.searchStrategy, lockIds: Object.keys(message.positionLocks || {}) }); return super.postMessage(message, transfer); }
      };
    });
    await page.reload({ waitUntil: 'networkidle2' });
    await page.click('#solveButton');
    await page.waitForFunction(() => window.__workerPayloads?.length > 0, { timeout: 15000 });
    const payload = await page.evaluate(() => window.__workerPayloads[0]), warning = await page.$eval('#searchWarning', node => ({ text: node.textContent, hidden: node.hidden }));
    assert.equal(payload.targetFamily, TARGET_FAMILY, 'inherited locks must not silently discard the selected target family');
    assert.deepEqual(payload.lockIds, ['43'], 'the warning must not destructively clear the saved lock');
    assert.equal(payload.searchStrategy, 'depth');
    assert.equal(warning.hidden, false, 'target lock warning must be visible');
    assert.match(warning.text, new RegExp(TARGET_FAMILY));
    assert.match(warning.text, /clear or re-save/);
    assert.deepEqual(errors, [], `lock preflight must not crash the app: ${errors.join('; ')}`);
    await page.click('#solveButton').catch(() => {});
    return { payload, warning };
  } finally {
    await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
}

(async () => {
  const { staleSignature } = sourceData();
  const branchReceipt = assertSeedCompatibility();
  const runtimeReceipt = await assertRuntimeQuarantine(staleSignature);
  const lockReceipt = await assertRuntimeLockWarning();
  console.log(JSON.stringify({ branchReceipt, runtimeReceipt, lockReceipt }));
})().catch(error => { console.error(error.stack || error); process.exitCode = 1; });
