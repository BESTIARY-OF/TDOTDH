(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.TDOTDHFamilySteering = api;
})(typeof globalThis === 'undefined' ? this : globalThis, function () {
  const MIN_WEIGHT = 0.1;
  const MAX_WEIGHT = 5;

  function normalizeWeight(value) {
    return Math.min(MAX_WEIGHT, Math.max(MIN_WEIGHT, Number(value) || 1));
  }

  function entriesFor(settings, knownFamilies) {
    const known = new Set(knownFamilies || []);
    const entries = settings instanceof Map ? [...settings.entries()] : Object.entries(settings || {});
    return entries
      .filter(([familyId, setting]) => known.has(familyId) && setting && setting.enabled)
      .map(([familyId, setting]) => {
        const weight = normalizeWeight(setting.weight);
        return { familyId, weight, threads: Math.max(1, Math.round(weight)) };
      });
  }

  // Build rounds across families, then across each family's weighted threads.
  // This keeps the view's selected family out of the search schedule entirely.
  function buildSchedule(settings, knownFamilies) {
    const entries = entriesFor(settings, knownFamilies), schedule = [];
    const maxThreads = entries.reduce((max, entry) => Math.max(max, entry.threads), 0);
    for (let threadIndex = 0; threadIndex < maxThreads; threadIndex++) {
      for (const entry of entries) {
        if (threadIndex < entry.threads) schedule.push({ familyId: entry.familyId, threadIndex });
      }
    }
    return { entries, schedule };
  }

  function familySeed(familySeeds, familyId) {
    return familySeeds instanceof Map ? familySeeds.get(familyId) : familySeeds?.[familyId];
  }

  function targetForPass(settings, knownFamilies, familySeeds, pass = 0) {
    const { schedule } = buildSchedule(settings, knownFamilies);
    const cursor = Number.isInteger(pass) && pass >= 0 ? pass : 0;
    if (!schedule.length) return { target: null, nextPass: cursor };

    const slot = schedule[cursor % schedule.length], seed = familySeed(familySeeds, slot.familyId);
    if (!seed) return { target: null, nextPass: cursor + 1 };
    const round = Math.floor(cursor / schedule.length);
    return {
      target: {
        familyId: slot.familyId,
        seed,
        threadIndex: slot.threadIndex,
        round,
        searchSalt: `${slot.familyId}:thread-${slot.threadIndex}:round-${round}`
      },
      nextPass: cursor + 1
    };
  }

  function targetsForRound(settings, knownFamilies, familySeeds, round = 0) {
    const { schedule } = buildSchedule(settings, knownFamilies), currentRound = Number.isInteger(round) && round >= 0 ? round : 0;
    return schedule.map(slot => {
      const seed = familySeed(familySeeds, slot.familyId);
      if (!seed) return null;
      return {
        familyId: slot.familyId,
        seed,
        threadIndex: slot.threadIndex,
        round: currentRound,
        searchSalt: `${slot.familyId}:thread-${slot.threadIndex}:round-${currentRound}`
      };
    }).filter(Boolean);
  }

  return { buildSchedule, entriesFor, normalizeWeight, targetForPass, targetsForRound };
});
