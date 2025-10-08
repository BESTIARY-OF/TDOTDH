# web-designer-v1: Architectural Lessons Learned

**Date**: October 8, 2025
**Status**: Proof of Concept Complete, Architecture Flawed

---

## What Works (Proof of Concept Success)

✅ **Combinatorial Logic**:
- Shape enumeration via backtracking works correctly
- Async generators prevent OOM, yield to UI thread
- Windowed caching (100 shapes, 1000 placements)
- Turn-taking mob placement strategy fixed and verified

✅ **Domain Model**:
- Yin/yang balance as primary classifier (not area)
- Area derived from geometry: `yang + yin/2`
- Room classes properly structured
- Mob placement constraints enforced

✅ **Algorithmic Foundations**:
- Canonical shape detection (no duplicates)
- Flood fill for shape validation
- Constraint-based placement generation
- Progressive enumeration without blocking

---

## What's Broken (Architectural Mistakes)

❌ **Canvas-First Architecture**:
- **Problem**: Everything rendered on `<canvas>` - grid view, single view, all UI
- **Why Wrong**: Canvas is for pixel-perfect graphics, not responsive layouts
- **Impact**: 
  - Grid looks like "scaled down static images"
  - Non-responsive, doesn't flow with page size
  - Accessibility issues (no semantic HTML)
  - Click handling complex and fragile

❌ **Should Have Been HTML/CSS**:
- Grid of shapes → `<div class="grid">` with CSS Grid or Flexbox
- Each shape cell → `<button>` or `<a>` with proper semantics
- Responsive by default (CSS handles layout)
- Accessible (keyboard nav, screen readers)
- Canvas ONLY for detailed shape rendering in single view

---

## Why This Happened (Root Cause Analysis)

1. **No Design Phase**: Jumped straight to implementation
2. **User Request Ambiguity**: "Grid of 9 shapes" - I interpreted as canvas grid
3. **Premature Optimization**: Thought canvas would be faster/simpler
4. **No Mockups**: Didn't visualize the responsive layout needs first
5. **Missing Requirements**: "Responsive" and "flows with page" not explicit

---

## Lessons for v2

### 1. **Start with Design Phase**
- Create mockups/wireframes BEFORE coding
- Define responsive breakpoints
- Sketch mobile, tablet, desktop layouts
- User validates design before implementation

### 2. **HTML-First Approach**
```html
<!-- Grid should be: -->
<div class="shape-grid">
  <button class="shape-cell" data-index="0">
    <canvas class="shape-thumbnail"></canvas>
    <span class="shape-label">#1</span>
  </button>
  <!-- Repeat for 9 shapes -->
</div>
```

### 3. **CSS for Layout**
```css
.shape-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
}

.shape-cell {
  aspect-ratio: 1;
  cursor: pointer;
}
```

### 4. **Canvas Only When Needed**
- Thumbnail rendering: Small canvas per grid cell
- Detail view: Full canvas for shape with mobs
- NOT for layout, navigation, or interactive elements

---

## v2 Requirements (Derived from v1 Mistakes)

### Functional Requirements
- [x] Enumerate shapes combinatorially
- [x] Place mobs with constraints
- [x] Navigate shape/placement space
- [ ] **Responsive grid layout** (NEW)
- [ ] **Accessible navigation** (NEW)
- [ ] **Mobile-friendly** (NEW)

### Non-Functional Requirements
- [ ] Responsive design (mobile, tablet, desktop)
- [ ] Semantic HTML (proper headings, buttons, links)
- [ ] Keyboard navigation (arrow keys, tab)
- [ ] Screen reader compatible
- [ ] Fast initial render (<1s to grid)
- [ ] Progressive enhancement (works without JS)

### Technical Architecture
- **Frontend**: HTML + CSS for structure/layout
- **Canvas**: Only for shape rendering (thumbnails + detail)
- **State Management**: Consider reactive framework (Vue/React) or vanilla Web Components
- **Routing**: URL-based navigation (shape index in query params)
- **Persistence**: localStorage for UI preferences

---

## Next Steps

1. **Document Current State**: 
   - Tag current commit as `v1-proof-of-concept`
   - Archive web-designer-v1 as reference
   - Create lessons-learned doc (this file)

2. **Plan v2 SDLC**:
   - Requirements gathering session
   - UI/UX design mockups (Figma, Excalidraw, paper)
   - Architecture decision records (ADRs)
   - Technology selection (vanilla vs framework)
   - Implementation sprints with design validation

3. **Separate Project**:
   - New folder: `prototypes/web-designer-v2/`
   - Clean slate implementation
   - Reference v1 for algorithmic logic only
   - Rewrite UI from scratch with HTML-first approach

---

## What to Salvage from v1

**Keep**:
- `src/core/*.js` - All combinatorial logic (95% reusable)
- `ShapeEnumerator.js` - Backtracking algorithm
- `MobPlacementGenerator.js` - Constraint solver
- `SystemConfig.js` - Data model and configuration
- Async generator patterns

**Discard**:
- `src/ui/BrowserRenderer.js` - Canvas-based grid rendering
- `src/ui/CombinatorialBrowser.js` - Tightly coupled to canvas
- `index.html` - Entire UI structure needs redesign
- Canvas-based click handling

**Refactor**:
- Split rendering: thumbnail generator vs detail renderer
- Separate state management from rendering
- Event-driven architecture (shapes loaded → render thumbnails)

---

## Success Criteria for v2

✅ **Grid responsive**: Works on phone, tablet, desktop
✅ **HTML semantic**: Proper buttons, links, headings
✅ **CSS layout**: Flexbox or Grid, no hardcoded sizes
✅ **Canvas minimal**: Only for shape pixel rendering
✅ **Accessible**: Keyboard nav, screen reader friendly
✅ **Fast**: Grid renders in <1 second
✅ **Maintainable**: Separation of concerns (logic vs UI)

---

**Conclusion**: v1 successfully proves the combinatorial algorithms work. The UI architecture is fundamentally flawed and cannot be incrementally fixed. v2 requires a complete UI rewrite with proper design phase.
