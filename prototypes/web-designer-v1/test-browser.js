// Node.js script to run the page with Puppeteer and capture console
const puppeteer = require('puppeteer');

(async () => {
  let exitCode = 0;
  const browser = await puppeteer.launch({ 
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const page = await browser.newPage();
  
  const logs = [];
  
  // Capture console messages
  page.on('console', msg => {
    const type = msg.type();
    const text = msg.text();
    const log = `[BROWSER ${type.toUpperCase()}] ${text}`;
    console.log(log);
    logs.push(log);
  });
  
  // Capture errors
  page.on('pageerror', error => {
    const log = `[BROWSER ERROR] ${error.message}\n${error.stack}`;
    console.log(log);
    logs.push(log);
  });
  
  // Capture request failures
  page.on('requestfailed', request => {
    console.log(`[REQUEST FAILED] ${request.url()}`);
  });
  
  const targetUrl = process.env.TDOTDH_URL || 'http://127.0.0.1:5174/';
  console.log(`[TEST] Loading ${targetUrl}`);
  
  try {
    await page.goto(targetUrl, {
      waitUntil: 'networkidle2',
      timeout: 10000
    });
    
    await page.waitForSelector('#board', { timeout: 10000 });
    await new Promise(resolve => setTimeout(resolve, 500));
    const requestedView = new URL(targetUrl).searchParams.get('view');
    const expectedView = ['solver', 'atlas', 'method'].includes(requestedView) ? requestedView : 'solver';
    const contract = await page.evaluate(() => {
      const views = {
        solver: !document.querySelector('#solverStage')?.hidden,
        atlas: !document.querySelector('#atlasView')?.hidden,
        method: !document.querySelector('#methodView')?.hidden
      };
      return {
      title: document.title,
      board: Boolean(document.querySelector('#board')),
      views,
      visibleView: Object.entries(views).find(([, visible]) => visible)?.[0] || null,
      preset: document.querySelector('#presetName')?.textContent?.trim() || null,
      url: window.location.href
      };
    });
    console.log('[TEST] Portable boot contract:', JSON.stringify(contract));
    if (!contract.board || contract.visibleView !== expectedView || !contract.preset) throw new Error(`Portable boot contract failed: expected ${expectedView}`);
    
    console.log('\n=== SUMMARY ===');
    console.log(`Total logs captured: ${logs.length}`);
    
  } catch (error) {
    console.log(`[TEST ERROR] ${error.message}`);
    exitCode = 1;
  } finally {
    await browser.close();
    process.exitCode = exitCode;
  }
})();
