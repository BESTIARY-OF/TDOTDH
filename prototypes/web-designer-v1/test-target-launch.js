const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const puppeteer = require('./node_modules/puppeteer');

const ROOT = __dirname;
const STORAGE_KEY = 'tdotdh-bestiary-presets-v1';
const PRESET_ID = 'SEDLEC-00Q_ISLAND-001';
const PIECE_IDS = [49, 43, 13, 26, 3, 4, 97, 9, 1, 21, 2, 6, 8, 24, 40];

function signatures() {
  const source = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
  const match = source.match(/const RECOVERED_SNAPSHOT_DATA\s*=\s*\[([\s\S]*?)\];/);
  assert.ok(match);
  return [...match[1].matchAll(/'([^']+)'/g)].map((entry) => entry[1]);
}

function summary(familyId) {
  return { version: 2, familyInfo: { id: familyId, family: familyId, seed: familyId, neighborCount: 6 }, centroidFamilyId: familyId, centroidFamily: familyId, centroidSeed: familyId, centroidNeighborCount: 6, width: 23, height: 9, area: 135, perimeter: 104, coast: 104, density: 0.65, score: 1, enclosure: 'strong', centroidEdgeCoast: false, centroidCornerCoast: false, centerSquareDistance: 0, centroidSquareOffset: 0, centerOffset: 0, radialVariance: 2.76, gravityVariance: 2.76, gravityTension: 1, inletCells: 0, inletRisk: 0, directions: {}, seedPreview: { width: 3, height: 3, cells: [{ id: 3, x: 1, y: 1 }] } };
}

function store() {
  const [first, second] = signatures();
  const definition = { id: PRESET_ID, name: 'The Opinionated Set', catalog: 'TDOTDH-100', centroidId: 3, maxModifiedPieces: 3, pieces: PIECE_IDS.map((permutation) => ({ permutation, transform: 'fixed' })) };
  return { version: 1, activeId: PRESET_ID, nextIndex: 2, presets: { [PRESET_ID]: { definition, snapshots: [{ signature: first, nodes: 1, summary: summary('F-0RHDG0U') }, { signature: second, nodes: 2, summary: summary('F-07MQJ78') }], progress: { totalNodes: 0, passes: 0 }, positionPreferences: {}, positionLocks: {}, familySteering: { 'F-0RHDG0U': { enabled: true, weight: 5 }, 'F-07MQJ78': { enabled: true, weight: 1 } }, searchSettings: { searchStrategy: 'depth' } } } };
}

function server() {
  return new Promise((resolve) => {
    const instance = http.createServer((request, response) => {
      const requestPath = new URL(request.url, 'http://127.0.0.1').pathname;
      const file = path.resolve(ROOT, requestPath === '/' ? 'index.html' : requestPath.slice(1));
      if (!file.startsWith(`${ROOT}${path.sep}`) || !fs.existsSync(file)) { response.writeHead(404); return response.end(); }
      response.writeHead(200, { 'content-type': path.extname(file) === '.js' ? 'text/javascript' : 'text/html', 'cache-control': 'no-store' });
      response.end(fs.readFileSync(file));
    });
    instance.listen(0, '127.0.0.1', () => resolve({ instance, url: `http://127.0.0.1:${instance.address().port}/` }));
  });
}

async function main() {
  const { instance, url } = await server();
  const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.evaluateOnNewDocument(() => {
    const NativeWorker = window.Worker;
    window.__workerPayloads = [];
    window.Worker = class extends NativeWorker {
      postMessage(message, transfer) { window.__workerPayloads.push({ targetFamily: message.targetFamily, targetSeed: message.targetSeed, threadIndex: message.threadIndex, searchSalt: message.searchSalt }); return super.postMessage(message, transfer); }
    };
  });
  try {
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    await page.evaluate((key, value) => localStorage.setItem(key, JSON.stringify(value)), STORAGE_KEY, store());
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.click('#familiesTab');
    await page.waitForSelector('.family-tab', { timeout: 30000 });
    await page.waitForFunction(() => !document.querySelector('#solveButton')?.disabled, { timeout: 30000 });
    await page.click('#solveButton');
    await new Promise((resolve) => setTimeout(resolve, 4000));
    const result = await page.evaluate(() => ({ payloads: window.__workerPayloads, status: document.querySelector('#searchStatus')?.textContent, progress: document.querySelector('#searchProgress')?.textContent, labels: [...document.querySelectorAll('.family-tab')].map((node) => node.getAttribute('aria-label')) }));
    assert.equal(result.payloads.length, 6, `expected six workers, got ${JSON.stringify(result)}`);
    assert.equal(result.payloads.filter((payload) => payload.targetFamily === 'F-0RHDG0U').length, 5);
    assert.equal(result.payloads.filter((payload) => payload.targetFamily === 'F-07MQJ78').length, 1);
    console.log(JSON.stringify({ ...result, errors }));
  } finally {
    await browser.close();
    await new Promise((resolve) => instance.close(resolve));
  }
}

main().catch((error) => { console.error(error.stack || error); process.exitCode = 1; });
