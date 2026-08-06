import { test, expect } from 'playwright/test';

const baseUrl = process.env.TDOTDH_URL || 'http://127.0.0.1:5517/';

async function boot(page) {
  const consoleErrors = [];
  const pageErrors = [];
  page.on('console', message => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });
  page.on('pageerror', error => pageErrors.push(error.message));
  await page.goto(baseUrl, { waitUntil: 'networkidle' });
  await expect(page.locator('#board')).toBeVisible();
  return { consoleErrors, pageErrors };
}

async function captureArrangement(page, { requireFamilies = 1, timeout = 30000 } = {}) {
  await page.getByRole('button', { name: /Find a new arrangement/ }).click();
  await expect.poll(() => page.locator('#board .cell').count(), { timeout }).toBeGreaterThan(0);
  if (requireFamilies > 1) {
    await expect.poll(() => page.locator('#familyTabs .family-tab').count(), { timeout }).toBeGreaterThanOrEqual(requireFamilies);
  }
  await page.getByRole('button', { name: /Pause auto-search/ }).click();
  await expect(page.getByRole('button', { name: /Find a new arrangement/ })).toBeVisible();
}

test('desktop boot keeps the three-column renderer inside the viewport', async ({ page }) => {
  const errors = await boot(page);
  const layout = await page.evaluate(() => ({
    viewport: window.innerWidth,
    documentWidth: document.documentElement.scrollWidth,
    board: (() => {
      const rect = document.querySelector('#board').getBoundingClientRect();
      return { width: rect.width, height: rect.height };
    })(),
    pieces: [...document.querySelectorAll('.piece-swatch i')].map(cell => {
      const rect = cell.getBoundingClientRect();
      return { width: rect.width, height: rect.height, visible: getComputedStyle(cell).visibility !== 'hidden' };
    }).filter(cell => cell.visible)
  }));

  expect(layout.documentWidth).toBeLessThanOrEqual(layout.viewport);
  expect(layout.board.width).toBeGreaterThan(0);
  expect(layout.board.height).toBeGreaterThan(0);
  for (const cell of layout.pieces) expect(Math.abs(cell.width - cell.height)).toBeLessThanOrEqual(1);
  expect(errors.consoleErrors).toEqual([]);
  expect(errors.pageErrors).toEqual([]);
});

test('navigation and empty-field interaction are keyboard/browser observable', async ({ page }) => {
  const errors = await boot(page);
  await page.getByRole('button', { name: /Atlas/ }).click();
  await expect(page.locator('#atlasView')).toBeVisible();
  expect(await page.locator('.workspace').evaluate(node => node.classList.contains('nav-atlas'))).toBeTruthy();
  expect(await page.locator('.atlas-hover-card')).toHaveCount(0);

  await page.getByRole('button', { name: /Solver/ }).click();
  await expect(page.locator('#solverStage')).toBeVisible();
  await page.getByRole('button', { name: /Find a new arrangement/ }).click();
  await expect(page.locator('#searchStatus')).toContainText(/Growing|Exploring|Pass|Arrangement|continuing|complete/i, { timeout: 5000 });
  await page.getByRole('button', { name: /Pause auto-search/ }).click().catch(() => {});
  expect(errors.consoleErrors).toEqual([]);
  expect(errors.pageErrors).toEqual([]);
});

test('a discovered field remains square and arrangement hover/click stays usable', async ({ page }) => {
  const errors = await boot(page);
  await page.getByRole('button', { name: /Find a new arrangement/ }).click();
  await page.locator('#board .cell').first().waitFor({ state: 'visible', timeout: 15000 });
  await page.getByRole('button', { name: /Pause auto-search/ }).click();

  const boardCells = await page.locator('#board .cell').evaluateAll(cells => cells.map(cell => {
    const rect = cell.getBoundingClientRect();
    return { width: rect.width, height: rect.height };
  }));
  expect(boardCells.length).toBeGreaterThan(0);
  for (const cell of boardCells) expect(Math.abs(cell.width - cell.height)).toBeLessThanOrEqual(1);

  await page.getByRole('tab', { name: /Families/ }).click();
  const arrangement = page.locator('.snapshot-card').first();
  await expect(arrangement).toBeVisible();
  await arrangement.hover();
  await expect(page.locator('.arrangement-hover-card')).toBeVisible();
  await arrangement.click();
  await expect(arrangement).toHaveClass(/active/);
  await expect(page.locator('.arrangement-hover-card')).toHaveCount(0);
  await page.mouse.move(10, 10);
  const refreshedArrangement = page.locator('.snapshot-card').first();
  await refreshedArrangement.hover();
  await expect(page.locator('.arrangement-hover-card')).toBeVisible();
  expect(errors.consoleErrors).toEqual([]);
  expect(errors.pageErrors).toEqual([]);
});

test('narrow view remains scroll-free and preserves square piece cells', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errors = await boot(page);
  const layout = await page.evaluate(() => ({
    viewport: window.innerWidth,
    documentWidth: document.documentElement.scrollWidth,
    board: (() => {
      const rect = document.querySelector('#board').getBoundingClientRect();
      return { right: rect.right, viewport: window.innerWidth };
    })(),
    pieces: [...document.querySelectorAll('.piece-swatch i')].map(cell => {
      const rect = cell.getBoundingClientRect();
      return { width: rect.width, height: rect.height, visible: getComputedStyle(cell).visibility !== 'hidden' };
    }).filter(cell => cell.visible)
  }));
  expect(layout.documentWidth).toBeLessThanOrEqual(layout.viewport);
  expect(layout.board.right).toBeLessThanOrEqual(layout.board.viewport + 1);
  for (const cell of layout.pieces) expect(Math.abs(cell.width - cell.height)).toBeLessThanOrEqual(1);
  expect(errors.consoleErrors).toEqual([]);
  expect(errors.pageErrors).toEqual([]);
});

test('selected arrangement and family panel survive a browser reload', async ({ page }) => {
  const errors = await boot(page);
  await captureArrangement(page);
  await page.getByRole('tab', { name: /Families/ }).click();
  const arrangement = page.locator('.snapshot-card').first();
  await expect(arrangement).toBeVisible();
  await arrangement.click();
  await expect(page.locator('.snapshot-card.active')).toHaveCount(1);
  expect(new URL(page.url()).searchParams.get('arrangement')).toBeTruthy();

  await page.reload({ waitUntil: 'networkidle' });
  await expect(page.locator('#familiesPanel')).toBeVisible();
  await expect(page.locator('.snapshot-card.active')).toHaveCount(1);
  expect(new URL(page.url()).searchParams.get('arrangement')).toBeTruthy();
  expect(errors.consoleErrors).toEqual([]);
  expect(errors.pageErrors).toEqual([]);
});

test('selecting an unrelated discovered family changes only the selected seed', async ({ page }) => {
  const errors = await boot(page);
  await captureArrangement(page, { requireFamilies: 2, timeout: 45000 });
  await page.getByRole('tab', { name: /Families/ }).click();
  const families = page.locator('#familyTabs .family-tab');
  await expect(families).toHaveCount(2);
  const firstLabel = await families.nth(0).getAttribute('aria-label');
  const secondLabel = await families.nth(1).getAttribute('aria-label');
  expect(firstLabel).not.toBe(secondLabel);

  await page.getByRole('button', { name: firstLabel }).click();
  await page.getByRole('button', { name: secondLabel }).click();
  await expect(page.getByRole('button', { name: secondLabel })).toHaveClass(/active/);
  await expect(page.locator('#familyDetail strong')).toContainText(secondLabel.match(/Seed family ([^,]+)/)?.[1] || 'Seed family');
  expect(errors.consoleErrors).toEqual([]);
  expect(errors.pageErrors).toEqual([]);
});

test('starting a search remains responsive with a large banked family', async ({ page }) => {
  const errors = await boot(page);
  await captureArrangement(page);
  const bankSize = await page.evaluate(() => {
    const storeKey = 'tdotdh-bestiary-presets-v1';
    const store = JSON.parse(localStorage.getItem(storeKey) || 'null');
    const record = store?.presets?.[store.activeId];
    const template = record?.snapshots?.[0];
    if (!record || !template?.signature) return 0;
    record.snapshots = Array.from({ length: 250 }, (_, index) => ({ signature: template.signature, nodes: index + 1 }));
    localStorage.setItem(storeKey, JSON.stringify(store));
    return record.snapshots.length;
  });
  expect(bankSize).toBe(250);

  await page.reload({ waitUntil: 'networkidle' });
  await page.getByRole('tab', { name: /Families/ }).click();
  await expect(page.locator('#snapshotCount')).toHaveText('250');
  await page.getByRole('tab', { name: /Pieces/ }).click();
  await page.getByRole('button', { name: /Find a new arrangement/ }).click();
  await expect(page.locator('#searchStatus')).toContainText(/Growing|Exploring|Pass|continuing|complete/i, { timeout: 5000 });
  await page.getByRole('button', { name: /Pause auto-search/ }).click().catch(() => {});
  expect(errors.consoleErrors).toEqual([]);
  expect(errors.pageErrors).toEqual([]);
});
