/*
 * Regression fixture for the overnight bank crash reported around 2,800
 * arrangements. It deliberately uses one valid arrangement signature many
 * times: the failure mode is record volume and startup/render work, not solver
 * uniqueness. Each record has a distinct node count so the fixture is still
 * a real bank of 2,800 persisted records.
 *
 * The test owns an ephemeral loopback server and browser context. It never
 * binds to or navigates port 5173.
 */
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const puppeteer = require('puppeteer');

const root = __dirname;
const storageKey = 'tdotdh-bestiary-presets-v1';
const fixtureSize = 2800;

function readFixtureSignatures() {
  const source = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
  const block = source.match(/const RECOVERED_SNAPSHOT_DATA = \[([\s\S]*?)\];/);
  const signatures = [...(block?.[1] || '').matchAll(/'([^']+)'/g)].map(match => match[1]);
  if (signatures.length < 2) throw new Error('Could not locate two valid catalog fixtures in app.js');
  return signatures;
}

function defaultPresetStore() {
  const ids = [49, 43, 13, 26, 3, 4, 97, 9, 1, 21, 2, 6, 8, 24, 40];
  const transforms = { 8: 'flip-x', 40: 'flip-xy', 43: 'flip-x' };
  const id = 'SEDLEC-00Q_ISLAND-001';
  return {
    version: 1,
    activeId: id,
    nextIndex: 2,
    presets: {
      [id]: {
        definition: { id, name: 'The Opinionated Set', catalog: 'TDOTDH-100', centroidId: 3, maxModifiedPieces: 3, pieces: ids.map(permutation => ({ permutation, transform: transforms[permutation] || 'fixed' })) },
        snapshots: [],
        progress: null,
        positionPreferences: {},
        positionLocks: {},
        familySteering: {},
        searchSettings: {}
      }
    }
  };
}

function serveStatic(request, response) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' });
    response.end();
    return;
  }
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(request.url || '/', 'http://127.0.0.1').pathname);
  } catch {
    response.writeHead(400);
    response.end();
    return;
  }
  const requested = pathname === '/' ? '/index.html' : pathname;
  const filePath = path.resolve(root, `.${requested}`);
  if (filePath !== root && !filePath.startsWith(`${root}${path.sep}`)) {
    response.writeHead(404);
    response.end();
    return;
  }
  fs.stat(filePath, (statError, fileStats) => {
    if (statError || !fileStats.isFile()) {
      response.writeHead(404);
      response.end();
      return;
    }
    const contentTypes = { '.css': 'text/css; charset=utf-8', '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml' };
    response.writeHead(200, { 'Cache-Control': 'no-cache', 'Content-Length': fileStats.size, 'Content-Type': contentTypes[path.extname(filePath)] || 'application/octet-stream' });
    if (request.method === 'HEAD') response.end();
    else fs.createReadStream(filePath).pipe(response);
  });
}

async function startServer() {
  const server = http.createServer(serveStatic);
  server.listen(0, '127.0.0.1');
  await new Promise((resolve, reject) => { server.once('listening', resolve); server.once('error', reject); });
  const address = server.address();
  return { server, url: `http://127.0.0.1:${address.port}/` };
}

async function main() {
  const { server, url } = await startServer();
  const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(`pageerror: ${error.message}`));
  page.on('console', message => { if (message.type() === 'error') errors.push(`console: ${message.text()}`); });
  try {
    await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });
    const store = await page.evaluate(key => JSON.parse(localStorage.getItem(key)), storageKey) || defaultPresetStore();
    const [signature, secondSignature] = readFixtureSignatures();
    store.presets[store.activeId].snapshots = Array.from({ length: fixtureSize }, (_, index) => ({ signature, nodes: index + 1 }));
    store.presets[store.activeId].progress = { totalNodes: fixtureSize, completedPasses: 1, exact: true, updatedAt: Date.now() };
    await page.evaluate(([key, value]) => localStorage.setItem(key, JSON.stringify(value)), [storageKey, store]);

    const reloadStarted = Date.now();
    await page.reload({ waitUntil: 'networkidle2', timeout: 30000 });
    await page.waitForSelector('#presetName', { timeout: 30000 });
    await page.click('#familiesTab');
    await page.waitForSelector('#snapshotCount');
    const result = await page.evaluate(() => ({
      snapshotCount: document.querySelector('#snapshotCount')?.textContent,
      familyCount: document.querySelector('#familyCount')?.textContent,
      renderedCards: document.querySelectorAll('.snapshot-card').length,
      boardPresent: Boolean(document.querySelector('#board')),
      heapBytes: performance.memory?.usedJSHeapSize || null,
      addSnapshotAvailable: typeof addSnapshot === 'function'
    }));
    if (result.snapshotCount !== String(fixtureSize)) throw new Error(`Expected ${fixtureSize} banked arrangements, got ${result.snapshotCount}`);
    if (result.renderedCards > 24) throw new Error(`Rendered ${result.renderedCards} cards instead of the bounded visible page`);
    if (!result.boardPresent) throw new Error('Main board disappeared after large-bank reload');
    if (!result.addSnapshotAvailable) throw new Error('addSnapshot is unavailable for the capture regression');
    const capture = await page.evaluate(signatureValue => {
      const placements = signatureValue.split('|').map(part => {
        const [idText, cellsText] = part.split(':');
        return { id: Number(idText), cells: cellsText.split(';').map(cell => { const [x, y] = cell.split(',').map(Number); return { x, y }; }) };
      });
      return { captured: addSnapshot(placements, 0), snapshotCount: document.querySelector('#snapshotCount')?.textContent };
    }, secondSignature);
    if (!capture.captured) throw new Error('A valid new arrangement was rejected during the compact-bank capture regression');
    if (errors.length) throw new Error(errors.join('\n'));
    console.log(JSON.stringify({ fixtureSize, reloadMs: Date.now() - reloadStarted, ...result, capture }));
  } finally {
    await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
}

main().catch(error => { console.error(`Large-bank regression failed: ${error.message}`); process.exitCode = 1; });
