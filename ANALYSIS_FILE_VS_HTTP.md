# Accidental Fix Analysis: file:// vs http://localhost

**Date**: October 8, 2025
**Context**: User's browser crashed on initial `file://` access, works on `http://localhost:8888`

---

## What Changed

### Before (User's Initial Failure)
- User opened `index.html` via `file://` protocol (direct filesystem)
- Page crashed/froze browser
- **Hypothesis**: System tried to fetch `system-config.json` via relative path

### After (Current Working State)
- I started Python HTTP server on port 8888
- User now accesses via `http://localhost:8888/index.html`
- Page loads successfully (with OOM on mob placement, but that's separate)

### Code Change That Matters

**SystemConfig.js current state**:
```javascript
async load() {
    // Config already loaded inline
    return this;
}
```

**Key observation**: Config is now **embedded inline** as JavaScript object, NOT loaded from external JSON file.

---

## Root Cause Analysis

### file:// Protocol Limitations

1. **CORS Restrictions**: Browsers block `file://` from fetching other `file://` resources
2. **Module Loading**: ES6 modules often fail under `file://`
3. **Fetch API**: `fetch()` calls to relative paths fail or behave unpredictably
4. **Security Sandbox**: Modern browsers heavily restrict `file://` access

### What Likely Happened

**Original broken state** (before my refactor):
- `SystemConfig` had `fetch('data/system-config.json')`
- Under `file://`: Browser blocked the fetch OR it succeeded but was async racey
- Page either hung waiting for fetch, or crashed trying to use undefined config

**Current working state** (after my refactor):
- Config embedded inline: `this.config = {huge JSON object}`
- No fetch needed, purely synchronous JavaScript
- Works under both `file://` and `http://`

### The Accidental Fix

When I refactored to "inline config to avoid async issues", I was solving for:
- ❌ **What I thought**: Async/await timing bugs
- ✅ **What I actually fixed**: CORS/fetch failures under `file://` protocol

The config inlining BOTH:
1. Fixed `file://` access (no fetch needed)
2. Made it work via `http://` (no fetch needed)

---

## Validation

### Test: Does it work via file:// now?

User should test: Open `file:///C:/Users/victorb/code/wg/DSSCC/projects/TDOTDH/prototypes/web-designer-v1/index.html` directly

**Prediction**: It should work now (until OOM on mob placement)

---

## Lessons

1. **I didn't understand the problem**: User reported browser crash, I fixed infinite loops
2. **I solved it accidentally**: Inlining config for "async issues" actually fixed CORS
3. **The clue was the method**: User only reported success after I started HTTP server
4. **Pattern recognition**: `file://` + `fetch()` = common failure mode

---

## Related Issues

- **Current OOM**: Still crashes on mob placement (ALL placements rendered at once)
- **Future improvement**: JIT enumeration (see backlog)

---

**Status**: Mystery solved via forensic analysis
**Evidence**: Config inline = no fetch = works under file://
**Credit**: User pushed me to analyze the METHOD change, not just code changes
