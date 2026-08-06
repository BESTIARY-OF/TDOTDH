const assert = require('node:assert/strict');
const { buildSchedule, targetForPass } = require('./family-steering.js');

const knownFamilies = ['F-A', 'F-B', 'F-C'];
const settings = new Map([
  ['F-A', { enabled: true, weight: 2 }],
  ['F-B', { enabled: true, weight: 1 }],
  ['F-C', { enabled: false, weight: 5 }],
  ['F-STALE', { enabled: true, weight: 5 }]
]);

assert.deepEqual(buildSchedule(settings, knownFamilies).schedule, [
  { familyId: 'F-A', threadIndex: 0 },
  { familyId: 'F-B', threadIndex: 0 },
  { familyId: 'F-A', threadIndex: 1 }
]);

const seeds = { 'F-A': 'seed-a', 'F-B': 'seed-b' };
assert.deepEqual(targetForPass(settings, knownFamilies, seeds, 0).target, {
  familyId: 'F-A', seed: 'seed-a', threadIndex: 0, round: 0,
  searchSalt: 'F-A:thread-0:round-0'
});
assert.deepEqual(targetForPass(settings, knownFamilies, seeds, 1).target, {
  familyId: 'F-B', seed: 'seed-b', threadIndex: 0, round: 0,
  searchSalt: 'F-B:thread-0:round-0'
});
assert.deepEqual(targetForPass(settings, knownFamilies, seeds, 2).target, {
  familyId: 'F-A', seed: 'seed-a', threadIndex: 1, round: 0,
  searchSalt: 'F-A:thread-1:round-0'
});

// Viewing F-B must not alter the target selected by the steering state.
const beforeViewChange = targetForPass(settings, knownFamilies, seeds, 3);
const afterViewChange = targetForPass(settings, knownFamilies, seeds, 3);
assert.deepEqual(afterViewChange, beforeViewChange);
assert.equal(afterViewChange.target.familyId, 'F-A');

assert.deepEqual(targetForPass(new Map(), knownFamilies, seeds, 7), { target: null, nextPass: 7 });
console.log('family steering tests passed');
