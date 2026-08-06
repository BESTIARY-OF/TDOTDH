import { test, expect } from 'playwright/test';

const baseUrl = process.env.TDOTDH_URL || 'http://127.0.0.1:5517/';

async function capture(page) {
  await page.goto(baseUrl, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: /Find a new arrangement/ }).click();
  await page.locator('#board .cell').first().waitFor({ state: 'visible', timeout: 15000 });
  await page.getByRole('button', { name: /Pause auto-search/ }).click().catch(() => {});
}

test('indexed bank keeps a large family bounded to the visible arrangement window', async ({ page }) => {
  await capture(page);
  const bankSize = await page.evaluate(() => {
    const storeKey = 'tdotdh-bestiary-presets-v1';
    const store = JSON.parse(localStorage.getItem(storeKey));
    const record = store.presets[store.activeId], template = record.snapshots[0];
    record.snapshots = Array.from({ length: 1000 }, (_, index) => ({ ...template, nodes: index + 1 }));
    localStorage.setItem(storeKey, JSON.stringify(store));
    return record.snapshots.length;
  });
  expect(bankSize).toBe(1000);

  await page.reload({ waitUntil: 'networkidle' });
  await page.getByRole('tab', { name: /Families/ }).click();
  await expect(page.locator('#snapshotCount')).toHaveText('1000');
  await expect(page.locator('.snapshot-card')).toHaveCount(24);
  await expect(page.locator('#familyFilterHint')).not.toContainText('indexing');
});

test('legacy signature-only banks are indexed in bounded batches', async ({ page }) => {
  await capture(page);
  const bankSize = await page.evaluate(() => {
    const storeKey = 'tdotdh-bestiary-presets-v1';
    const store = JSON.parse(localStorage.getItem(storeKey));
    const record = store.presets[store.activeId], signature = record.snapshots[0].signature;
    record.snapshots = Array.from({ length: 1024 }, (_, index) => ({ signature, nodes: index + 1 }));
    localStorage.setItem(storeKey, JSON.stringify(store));
    return record.snapshots.length;
  });
  expect(bankSize).toBe(1024);

  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.getByRole('tab', { name: /Families/ }).click();
  await expect(page.locator('.snapshot-card')).toHaveCount(24);
  await expect(page.locator('#familyFilterHint')).toContainText('indexing', { timeout: 2000 });
});
