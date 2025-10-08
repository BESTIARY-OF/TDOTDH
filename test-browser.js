// Node.js script to run the page with Puppeteer and capture console
const puppeteer = require('puppeteer');

(async () => {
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
  
  console.log('[TEST] Loading http://localhost:8888/index.html');
  
  try {
    await page.goto('http://localhost:8888/index.html', { 
      waitUntil: 'networkidle2',
      timeout: 10000
    });
    
    console.log('[TEST] Page loaded, waiting 3 seconds for execution...');
    await page.waitForTimeout(3000);
    
    console.log('\n=== SUMMARY ===');
    console.log(`Total logs captured: ${logs.length}`);
    
  } catch (error) {
    console.log(`[TEST ERROR] ${error.message}`);
  } finally {
    await browser.close();
    process.exit(0);
  }
})();
