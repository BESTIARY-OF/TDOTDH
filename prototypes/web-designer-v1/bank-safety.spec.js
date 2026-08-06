import { test, expect } from '@playwright/test';

const baseUrl = process.env.TDOTDH_URL || 'http://127.0.0.1:5517/';
const bankSize = 2800;

test.setTimeout(120000);

async function captureArrangement(page) {
  await page.getByRole('button', { name: /Find a new arrangement/ }).click();
  await expect.poll(() => page.locator('#board .cell').count(), { timeout: 30000 }).toBeGreaterThan(0);
  await page.getByRole('button', { name: /Pause auto-search/ }).click();
}

test('large banks keep worker payloads bounded and progress writes small', async ({ page }) => {
  const consoleErrors = [];
  const pageErrors = [];
  page.on('console', message => { if (message.type() === 'error') consoleErrors.push(message.text()); });
  page.on('pageerror', error => pageErrors.push(error.message));
  await page.goto(baseUrl, { waitUntil: 'networkidle' });
  await captureArrangement(page);

  const fixture = await page.evaluate(({ bankSize }) => {
    const storeKey = 'tdotdh-bestiary-presets-v1';
    const progressKey = 'tdotdh-bestiary-search-progress-v1';
    const store = JSON.parse(localStorage.getItem(storeKey) || 'null');
    const record = store?.presets?.[store.activeId];
    const template = record?.snapshots?.[0];
    if (!record || !template?.signature) throw new Error('A captured arrangement is required for the bank fixture.');
    record.snapshots = Array.from({ length: bankSize }, (_, index) => ({
      // Keep every fixture record geometrically valid. The bank-size failure
      // is about record volume; node counts distinguish the persisted rows.
      signature: template.signature,
      nodes: index + 1
    }));
    localStorage.setItem(storeKey, JSON.stringify(store));
    localStorage.setItem(progressKey, JSON.stringify({ presetId: store.activeId, totalNodes: 900000, completedPasses: 300, exact: true, updatedAt: Date.now() }));
    return { snapshots: record.snapshots.length, expectedNodes: 900000 };
  }, { bankSize });
  expect(fixture.snapshots).toBe(bankSize);

  await page.addInitScript(() => {
    const NativeWorker = window.Worker;
    window.__tdotdhWorkerPayloads = [];
    window.Worker = class extends NativeWorker {
      postMessage(message, transfer) {
        window.__tdotdhWorkerPayloads.push({
          knownSignatures: message.knownSignatures?.length || 0,
          bytes: JSON.stringify(message).length
        });
        return super.postMessage(message, transfer);
      }
    };
  });
  await page.reload({ waitUntil: 'networkidle', timeout: 45000 });
  await expect(page.locator('#snapshotCount')).toHaveText(String(bankSize), { timeout: 45000 });
  await page.getByRole('tab', { name: /Pieces/ }).click();
  await page.getByRole('button', { name: /Find a new arrangement/ }).click();
  await expect.poll(() => page.evaluate(() => window.__tdotdhWorkerPayloads?.length || 0), { timeout: 10000 }).toBeGreaterThan(0);

  const observation = await page.evaluate(() => ({
    payload: window.__tdotdhWorkerPayloads.at(-1),
    progress: JSON.parse(localStorage.getItem('tdotdh-bestiary-search-progress-v1') || 'null')
  }));
  expect(observation.payload.knownSignatures).toBeLessThanOrEqual(256);
  expect(observation.payload.bytes).toBeLessThan(160000);
  expect(observation.progress.totalNodes).toBe(900000);
  await page.getByRole('button', { name: /Pause auto-search/ }).click().catch(() => {});
  expect(consoleErrors).toEqual([]);
  expect(pageErrors).toEqual([]);
});
