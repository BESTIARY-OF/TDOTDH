# Field Guide portability contract

This prototype is a static web app. It does not require Codex, an in-app browser, or a browser extension.

## Launch

From this directory, use an ordinary HTTP server:

```powershell
npm run serve
```

That serves the app on `http://<machine-ip>:5174/` and binds to `0.0.0.0`, so another machine on the LAN can open it when the host firewall permits the port. `file://` is not a supported launch mode because workers and browser storage behave differently there.

The port is intentionally `5174` on the devline. The existing staging app remains on its own port and is not changed by this contract.

## Shareable URL state

The app keeps large dynamic search banks in origin-local storage. A URL carries only a small, reproducible view selection:

```text
/?preset=SEDLEC-00Q_ISLAND-001&view=solver&panel=families&family=F-07MQJ78&arrangement=<snapshot-signature>
```

Supported parameters:

- `preset`: local preset ID; if absent locally, the app falls back to its default preset.
- `view`: `solver`, `atlas`, or `method`.
- `panel`: `pieces` or `families`.
- `family`: stable discovered family ID.
- `arrangement`: exact persisted snapshot signature, not a list index.

Selection changes update the URL with `history.replaceState`, so reloads and handoffs do not depend on Codex tab state. The arrangement signature only resolves on a machine that has the corresponding snapshot in its local storage; it is deliberately not a claim that private search data has been exported.

## Claude Code / Playwright / Firefox handoff

Any browser automation tool can use the same contract:

1. Start the server and record the resulting base URL.
2. Open the base URL or a contract URL with `page.goto()` / Firefox navigation.
3. Wait for `#board` and inspect ordinary DOM elements such as `#presetName`, `#familyTabs`, `#snapshotList`, and `#board`.
4. Click ordinary buttons (`#solverNav`, `#atlasNav`, `#familiesTab`, snapshot cards) or navigate by URL.

No Codex-specific browser API, tab ID, or debug port is required. Do not assume a Chrome CDP port is interchangeable with Firefox: use Playwright-managed Firefox or the environment's supported WebDriver/BiDi path for Firefox, and reserve CDP/extension attachment for Chromium-family browsers.

### Playwright smoke path

Claude Code can use its own Playwright installation; it does not need the
Puppeteer dependency used by the legacy smoke script:

```js
const { chromium } = require('playwright');
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();
await page.goto('http://127.0.0.1:5174/', { waitUntil: 'domcontentloaded' });
await page.locator('#board').waitFor();
console.log(await page.locator('#presetName').textContent());
await browser.close();
```

For an existing Chromium/Chrome session, Playwright's
`chromium.connectOverCDP('http://127.0.0.1:9222')` can attach when that
browser was deliberately launched with a remote-debugging endpoint. That
endpoint is a browser-automation concern, not an app setting. Only one agent
should mutate a shared tab at a time; otherwise clicks, URL state, and the
search worker can race.

### LAN and state handoff

The server binds to all interfaces for LAN use. On Windows, allow inbound TCP
5174 through the host firewall only on the intended private network, then give
the other computer the host's private address. The target machine must import
the JSON export separately: browser `localStorage` is scoped to the browser
profile and origin, so simply opening the same LAN URL does not expose the
origin bank from the first machine.

Useful official automation references:

- [Playwright browser support](https://playwright.dev/docs/browsers)
- [Playwright `connectOverCDP`](https://playwright.dev/docs/api/class-browsertype#browser-type-connect-over-cdp)
- [Firefox Remote Agent protocols](https://firefox-source-docs.mozilla.org/remote/index.html)

## Smoke test

With `npm run serve` running in another terminal:

```powershell
npm test
# or point the test at another host/port:
$env:TDOTDH_URL = 'http://192.168.1.20:5174/?view=atlas'
npm run test:browser
```

The smoke test verifies a normal browser boot and the portable DOM contract. It does not assert the presence of another machine's localStorage snapshots.

## Machine-downloadable pack

Use the app's **Method → Export + bank** action, then run the packager described in [PACKAGING.md](PACKAGING.md). The export now serializes the hydrated in-memory bank, including captures restored from IndexedDB, and records the centroid and search profile alongside the arrangements. The packager combines that dynamic instance data with the static app and emits a `pack-manifest.json` for another agent to install.
