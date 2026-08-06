const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const puppeteer = require('puppeteer');

const ROOT = __dirname;
const APP_JS = path.join(ROOT, 'app.js');
const INDEX_HTML = path.join(ROOT, 'index.html');
const PORT = 0;
const PRESET_STORAGE_KEY = 'tdotdh-bestiary-presets-v1';
const PRESET_ID = 'SEDLEC-00Q_ISLAND-001';
const PIECE_IDS = [49, 43, 13, 26, 3, 4, 97, 9, 1, 21, 2, 6, 8, 24, 40];

function recoveredSignatures() {
  const source = fs.readFileSync(APP_JS, 'utf8');
  const match = source.match(/const RECOVERED_SNAPSHOT_DATA\s*=\s*\[([\s\S]*?)\];/);
  assert.ok(match, 'RECOVERED_SNAPSHOT_DATA should remain available as a deterministic fixture source');
  const values = [...match[1].matchAll(/'([^']+)'/g)].map((entry) => entry[1]);
  assert.ok(values.length >= 2, 'the recovered fixture must contain two valid arrangement signatures');
  return values;
}

function mutateFirstPiece(signature, offset) {
  if (offset === 0) return signature;
  const [firstPiece, ...rest] = signature.split('|');
  const separator = firstPiece.indexOf(':');
  assert.ok(separator > 0, 'snapshot signature should contain a piece separator');
  const pieceId = firstPiece.slice(0, separator);
  const cells = firstPiece.slice(separator + 1).split(';').map((cell) => {
    const [x, y] = cell.split(',').map(Number);
    assert.ok(Number.isFinite(x) && Number.isFinite(y), 'snapshot cells should be numeric');
    return `${x + offset},${y}`;
  });
  return [`${pieceId}:${cells.join(';')}`, ...rest].join('|');
}

function summaryFor(familyId, label, score) {
  return {
    version: 2,
    familyInfo: {
      id: familyId,
      family: label,
      seed: label,
      neighborCount: 6,
    },
    centroidFamilyId: familyId,
    centroidFamily: label,
    centroidSeed: label,
    centroidNeighborCount: 6,
    width: 23,
    height: 9,
    area: 135,
    perimeter: 104,
    coast: 104,
    density: 0.65,
    score,
    enclosure: 'strong',
    centroidEdgeCoast: false,
    centroidCornerCoast: false,
    centerSquareDistance: 0,
    centroidSquareOffset: 0,
    centerOffset: 0,
    radialVariance: 2.76,
    gravityVariance: 2.76,
    gravityTension: 1,
    inletCells: 0,
    inletRisk: 0,
    directions: {},
    seedPreview: {
      width: 3,
      height: 3,
      cells: [
        { id: 3, x: 1, y: 1 },
        { id: 1, x: 0, y: 1 },
        { id: 2, x: 2, y: 1 },
        { id: 4, x: 1, y: 0 },
        { id: 5, x: 1, y: 2 },
      ],
    },
  };
}

function initialStore(largeRecords, smallSignature) {
  const definition = {
    id: PRESET_ID,
    name: 'The Opinionated Set',
    catalog: 'TDOTDH-100',
    centroidId: 3,
    maxModifiedPieces: 3,
    pieces: PIECE_IDS.map((permutation) => ({ permutation, transform: 'fixed' })),
  };
  return {
    version: 1,
    activeId: PRESET_ID,
    nextIndex: 2,
    presets: {
      [PRESET_ID]: {
        definition,
        snapshots: [...largeRecords, { signature: smallSignature, nodes: 1 }],
        progress: { totalNodes: 0, passes: 0 },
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
    if (!filePath.startsWith(`${ROOT}${path.sep}`) || !fs.existsSync(filePath)) {
      response.writeHead(404);
      response.end('not found');
      return;
    }
    const extension = path.extname(filePath);
    const contentType = extension === '.js' ? 'text/javascript; charset=utf-8' : 'text/html; charset=utf-8';
    response.writeHead(200, { 'content-type': contentType, 'cache-control': 'no-store' });
    response.end(fs.readFileSync(filePath));
  });
  return new Promise((resolve) => {
    server.listen(PORT, '127.0.0.1', () => {
      const address = server.address();
      resolve({ server, url: `http://127.0.0.1:${address.port}/` });
    });
  });
}

async function main() {
  const [baseSignature, smallSignature] = recoveredSignatures();
  const largeFamilyId = 'F-BANKED-2800';
  const largeRecords = Array.from({ length: 2800 }, (_, index) => ({
    signature: mutateFirstPiece(baseSignature, index),
    nodes: index + 1,
    summary: summaryFor(largeFamilyId, 'banked-large-family', 100 - index / 10000),
  }));
  const store = initialStore(largeRecords, smallSignature);
  const { server, url } = await staticServer();
  const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`console: ${message.text()}`);
  });

  try {
    await page.goto(url, { waitUntil: 'networkidle2' });
    await page.evaluate((key, value) => localStorage.setItem(key, JSON.stringify(value)), PRESET_STORAGE_KEY, store);
    await page.reload({ waitUntil: 'networkidle2' });
    await page.waitForSelector('.family-tab', { timeout: 15000 });

    const families = await page.$$eval('.family-tab', (tabs) => tabs.map((tab) => ({
      label: tab.getAttribute('aria-label'),
      text: tab.textContent,
    })));
    assert.equal(families.length, 2, 'the bank and unrelated family should be the only visible families');
    const largeFamily = families.find((family) => family.text.includes('2800'));
    const smallFamily = families.find((family) => /, 1 arrangements$/.test(family.label || ''));
    assert.ok(largeFamily, `large banked family should be visible with its count: ${JSON.stringify(families)}`);
    assert.ok(smallFamily, `unrelated selected family should be visible with its count: ${JSON.stringify(families)}`);
    const smallFamilyId = smallFamily.label.match(/^Seed family (.+), 1 arrangements$/)?.[1];
    assert.ok(smallFamilyId, 'unrelated family id should be exposed in its accessible label');

    await page.evaluate((key, familyId) => {
      const state = JSON.parse(localStorage.getItem(key));
      const record = state.presets["SEDLEC-00Q_ISLAND-001"];
      record.searchSettings = { searchStrategy: 'depth' };
      record.familySteering = { [familyId]: { enabled: true, weight: 1 } };
      localStorage.setItem(key, JSON.stringify(state));
    }, PRESET_STORAGE_KEY, smallFamilyId);

    await page.evaluateOnNewDocument(() => {
      const NativeWorker = window.Worker;
      window.__workerPayloads = [];
      window.Worker = class extends NativeWorker {
        postMessage(message, transfer) {
          window.__workerPayloads.push({
            targetFamily: message.targetFamily,
            knownSignatures: Array.isArray(message.knownSignatures) ? message.knownSignatures.length : 0,
            knownFamilies: Array.isArray(message.knownCentroidFamilies) ? message.knownCentroidFamilies.length : 0,
            bytes: JSON.stringify(message).length,
          });
          return super.postMessage(message, transfer);
        }
      };
    });
    await page.reload({ waitUntil: 'networkidle2' });
    await page.click('#familiesTab');
    await page.waitForSelector(`button.family-tab[aria-label="${smallFamily.label}"]`, { timeout: 15000 });
    await page.click(`button.family-tab[aria-label="${smallFamily.label}"]`);
    await page.waitForFunction(() => document.querySelectorAll('.snapshot-card').length === 1);
    assert.equal(await page.$$eval('.snapshot-card', (cards) => cards.length), 1, 'selecting the small family must render only its arrangement');

    await page.click('#solveButton');
    await page.waitForFunction(() => window.__workerPayloads?.length > 0, { timeout: 15000 });
    const payload = await page.evaluate(() => window.__workerPayloads.at(-1));
    assert.equal(payload.targetFamily, smallFamilyId, 'search must target the selected unrelated family');
    assert.ok(payload.knownSignatures <= 256, `worker signature payload must be capped (got ${payload.knownSignatures})`);
    assert.ok(payload.bytes < 160000, `worker payload must remain bounded (got ${payload.bytes} bytes)`);
    assert.match(await page.$eval('#familyDetail', (node) => node.textContent), /1 of 1 shown/, 'search must not switch the selected family');
    assert.ok((await page.$$eval('.snapshot-card', (cards) => cards.length)) <= 24, 'visible arrangements must remain bounded');
    assert.deepEqual(errors, [], `browser should remain crash-free: ${errors.join('; ')}`);

    await page.click('#solveButton');
    console.log(JSON.stringify({
      url,
      bankedRecords: largeRecords.length,
      distinctBankedSignatures: new Set(largeRecords.map((record) => record.signature)).size,
      families,
      selectedFamily: smallFamilyId,
      payload,
      visibleSmallFamilyCards: await page.$$eval('.snapshot-card', (cards) => cards.length),
      errors,
    }));
  } finally {
    await browser.close();
    await new Promise((resolve) => server.close(resolve));
  }
}

main().catch((error) => {
  console.error(error.stack || error);
  process.exitCode = 1;
});
