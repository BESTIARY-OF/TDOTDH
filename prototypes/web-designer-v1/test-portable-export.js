'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');

const source = fs.readFileSync(require.resolve('./app.js'), 'utf8');

assert.match(source, /snapshotBankRestorePromise: null/);
assert.match(source, /app\.snapshotBankRestorePromise = restoreSnapshotBank\(\);/);
assert.match(source, /if \(includeDynamic && app\.snapshotBankRestorePromise\) await app\.snapshotBankRestorePromise;/);

console.log('portable export hydration guard passed');
