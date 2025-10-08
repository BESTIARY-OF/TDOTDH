# Improvement Backlog: JIT Enumeration Strategy

**Created**: October 8, 2025
**Priority**: HIGH (user experienced OOM crash)
**Status**: NOT STARTED (commit current progress first)

---

## Current Problem

**Symptom**: Browser runs out of memory when enumerating mob placements
**Root Cause**: System calculates AND renders ALL placements at once

### Current Flow
```javascript
// When user clicks "Enumerate Placements"
1. Calculate ALL possible placements (potentially millions)
2. Store ALL in memory: browser.allPlacements[]
3. Render current placement (index 0)
4. User navigates: prev/next just changes index

Result: OOM when placement space is large
```

### Example Scale
- Area-10 room: 100 cells
- 8 yang mobs + 4 yin mobs = 12 total
- Rough estimate: C(100,12) × orientations = billions of possibilities
- Even with constraints: still millions of valid placements
- Cannot fit in memory

---

## Proposed Solution: JIT (Just-In-Time) Enumeration

### Architecture Change

**Math Bounds Calculation** (cheap, synchronous):
```javascript
// On room/shape selection:
const bounds = calculatePlacementBounds(shape, mobComposition);
// Result: { minPlacements: 1000, maxPlacements: 50000, estimated: 12500 }
// Show to user: "~12,500 possible placements"
```

**Async Generator Pattern** (lazy, on-demand):
```javascript
// Don't store placements, generate one at a time
async function* enumeratePlacements(shape, mobs, strategy) {
    // Backtracking algorithm that YIELDS instead of STORES
    for (const placement of backtrack(shape, mobs, strategy)) {
        yield placement;
    }
}

// UI navigation
await generator.next();     // Get next placement
await generator.previous(); // Need bidirectional generator or cache small window
```

**Windowed Caching** (balance memory and speed):
```javascript
class PlacementNavigator {
    constructor(generator, windowSize = 100) {
        this.generator = generator;
        this.window = [];        // Cache last N placements
        this.currentIndex = 0;
        this.totalEstimated = estimatedCount;
    }
    
    async next() {
        if (needToGenerate) {
            this.window.push(await this.generator.next());
        }
        this.currentIndex++;
    }
    
    async previous() {
        // Use cache if available, else error/restart
        if (this.currentIndex > 0) {
            this.currentIndex--;
        }
    }
}
```

---

## Implementation Tasks

### 1. Mathematical Bounds Calculation
- [ ] Count available cells per mob type
- [ ] Calculate combinatorial upper bound: C(n,k)
- [ ] Apply constraint filters to estimate actual count
- [ ] Display to user BEFORE enumeration

### 2. Convert Backtracking to Generator
- [ ] Modify `MobPlacementGenerator._placeMobs()` to use `yield`
- [ ] Convert from collecting array to generating on-demand
- [ ] Test generator produces same results as current (unit tests)

### 3. Windowed Cache Navigator
- [ ] Implement PlacementNavigator class
- [ ] Bidirectional navigation with cache
- [ ] Handle edge cases (beginning, end, restart)
- [ ] Progress indicator: "Placement 47 of ~12,500"

### 4. UI Integration
- [ ] Replace `browser.allPlacements[]` with `navigator`
- [ ] Update prev/next buttons to `await` generator
- [ ] Show "Generating..." spinner when computing
- [ ] Add "Jump to index" feature (if feasible)

### 5. Performance Optimization
- [ ] Profile generator speed (ms per placement)
- [ ] Adjust window size based on generation speed
- [ ] Consider Web Worker for background generation
- [ ] Pre-generate next N placements while user views current

---

## Benefits

1. **Memory**: O(N) window instead of O(total) storage
2. **Responsiveness**: User sees first placement immediately
3. **Scalability**: Works with millions of placements
4. **Transparency**: Shows estimated total upfront
5. **Flexibility**: Can add filters/search without regenerating all

---

## Risks & Mitigations

### Risk: Slow generation per placement
**Mitigation**: Pre-generate small batch (10-20) in background

### Risk: User wants to jump to placement 5000
**Mitigation**: Two modes:
- Fast navigation: Stay in cached window
- Jump mode: "Generating placements 1-5000, please wait..."

### Risk: Bidirectional navigation without full cache
**Mitigation**: 
- Cache visited placements up to window size
- "Previous" only works within visited set
- Or: Restart from beginning if going too far back

### Risk: Non-deterministic generation order
**Mitigation**: 
- Ensure backtracking order is deterministic
- Use same seed/order every time
- Document ordering strategy

---

## Example User Flow

### Before (Current)
```
1. User selects room shape
2. User clicks "Enumerate Placements"
3. Browser freezes for 30 seconds
4. [OOM CRASH]
```

### After (Proposed)
```
1. User selects room shape
2. System shows: "Estimated ~12,500 placements"
3. User clicks "Generate First Placement"
4. [0.1s] First placement appears
5. User clicks "Next" → [0.1s] Second placement
6. User can navigate through thousands without OOM
```

---

## Testing Strategy

1. **Unit tests**: Generator produces correct placements
2. **Memory tests**: Monitor heap usage over 1000 navigations
3. **Performance tests**: Measure generation speed across room sizes
4. **UI tests**: Verify buttons, spinners, progress indicators
5. **Edge cases**: Empty rooms, single placement, massive spaces

---

## DO NOT IMPLEMENT YET

User requested:
> "DO not do this change yet -- commit your progress first -- but mark this as an improvement task."

This document fulfills that requirement.

---

**Status**: Backlog item, well-specified, ready for implementation after current sprint
**Impact**: HIGH - fixes OOM crashes, enables exploration of large spaces
**Effort**: MEDIUM - 2-3 day refactor with testing
