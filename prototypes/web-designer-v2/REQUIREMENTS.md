# TDOTDH Web Designer v2 - Requirements Document

**Date**: October 8, 2025  
**Status**: Planning Phase  
**Philosophy**: Rock → Snake → Disco Horse (Base → Progressive → Enhanced)

---

## Core Philosophy: Graceful Degradation on Progressive Enhancement

### Layer 0: The Rock (Base HTML)
**The place for the rock to go** - Pure semantic HTML that works without CSS or JavaScript.

```html
<!-- Rock: Works in Lynx, screen readers, 1995 browsers -->
<main>
  <nav>
    <a href="#shape-1">Shape 1</a>
    <a href="#shape-2">Shape 2</a>
  </nav>
  <article id="shape-1">
    <h2>Shape 1 of 100</h2>
    <pre>ASCII art representation</pre>
    <dl>
      <dt>Area</dt><dd>10</dd>
      <dt>Perimeter</dt><dd>16</dd>
    </dl>
  </article>
</main>
```

### Layer 1: The Snake (CSS Enhancement)
**The base version of the disco horse** - Responsive layout, mobile-first, orientation-aware.

```css
/* Snake: Works without JavaScript, gracefully degrades */
.shape-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 1rem;
}

@media (orientation: portrait) {
  .shape-grid { grid-template-columns: repeat(2, 1fr); }
}

@media (orientation: landscape) and (min-width: 768px) {
  .shape-grid { grid-template-columns: repeat(3, 1fr); }
}
```

### Layer 2: The Disco Horse (JavaScript Enhancement)
**Full experience** - Canvas rendering, HTMX interactivity, hotkeys, dockable panes.

---

## Requirements Hierarchy

### Functional Requirements

#### FR-1: Shape Enumeration
- **FR-1.1**: Enumerate polyominoes for given area (reuse v1 logic)
- **FR-1.2**: Display shapes in responsive grid (HTML, not canvas)
- **FR-1.3**: Navigate via pagination (URL params: `?page=2`)
- **FR-1.4**: Navigate via hotkeys (←/→ for prev/next)
- **FR-1.5**: Deep link to specific shape (`?shape=42`)

#### FR-2: Mob Placement
- **FR-2.1**: Generate placements per strategy (reuse v1 logic)
- **FR-2.2**: Toggle visibility (checkbox + hotkey M)
- **FR-2.3**: Persistent state (localStorage)
- **FR-2.4**: Strategy selection (dropdown + hotkey S)

#### FR-3: Multi-Device Support
- **FR-3.1**: Mobile portrait: 2-column grid, touch navigation
- **FR-3.2**: Mobile landscape: 3-column grid, swipe gestures
- **FR-3.3**: Tablet: Dockable sidebar, drag-to-reorder
- **FR-3.4**: Desktop: Photoshop-level docking, multi-pane
- **FR-3.5**: Orientation change: Reflow layout without reload

#### FR-4: Accessibility
- **FR-4.1**: Keyboard navigation (tab, arrow keys)
- **FR-4.2**: Screen reader support (ARIA labels)
- **FR-4.3**: High contrast mode
- **FR-4.4**: Focus indicators
- **FR-4.5**: Skip links

---

### Non-Functional Requirements

#### NFR-1: Performance
- **NFR-1.1**: Initial page load <1s (HTML visible immediately)
- **NFR-1.2**: Shape enumeration non-blocking (Web Workers)
- **NFR-1.3**: Canvas thumbnails lazy-loaded (Intersection Observer)
- **NFR-1.4**: 60fps animations (CSS transforms, GPU acceleration)

#### NFR-2: Responsiveness
- **NFR-2.1**: Mobile-first design (320px baseline)
- **NFR-2.2**: Fluid typography (clamp, rem units)
- **NFR-2.3**: Touch targets ≥44px (WCAG AAA)
- **NFR-2.4**: Viewport units for full-screen modes

#### NFR-3: Maintainability
- **NFR-3.1**: One function per file
- **NFR-3.2**: One class per function
- **NFR-3.3**: Aggressive subfoldering (see Architecture)
- **NFR-3.4**: TypeScript for phase space enums
- **NFR-3.5**: Declarative config, imperative execution separation

---

## Architecture Principles

### 1. One Function Per File
```
src/
  domain/
    shape/
      enumerate.js          # enumerateShapes(area)
      canonicalize.js       # canonicalizeShape(shape)
      getBounds.js          # getShapeBounds(shape)
    mob/
      generatePlacements.js # generateMobPlacements(shape, config)
      validatePlacement.js  # validateMobPlacement(placement)
```

### 2. Aggressive Subfoldering
```
src/
  core/           # Domain logic (pure functions)
    shape/
    mob/
    room/
  state/          # State management (shared across UI)
    shapeStore.js
    placementStore.js
    uiStore.js
  ui/             # Presentation (HTMX + HTML)
    components/
      ShapeGrid.html
      ShapeCard.html
      MobOverlay.html
    layouts/
      MobilePortrait.html
      MobileLandscape.html
      Desktop.html
  features/       # User-facing features
    navigation/
    filtering/
    export/
  infrastructure/ # Technical concerns
    canvas/
    storage/
    hotkeys/
```

### 3. Semantic HTML First (HTMX Philosophy)
```html
<!-- HTMX pattern: HTML-driven, server/client hybrid -->
<button 
  hx-get="/shapes?page=2" 
  hx-target="#shape-grid"
  hx-swap="innerHTML"
  hx-push-url="true"
  class="page-next"
  aria-label="Next page">
  Next ►
</button>

<!-- Graceful degradation: works as regular link without JS -->
<a href="/shapes?page=2" class="page-next-fallback">Next ►</a>
```

### 4. Aggressive OOP Decomposition
```javascript
// Base abstraction
class Polyomino {
  constructor(cells) { this.cells = cells; }
  area() { return this.cells.length; }
  getBounds() { /* ... */ }
}

// Specialized subclass
class CanonicalPolyomino extends Polyomino {
  constructor(cells) {
    super(Polyomino.canonicalize(cells));
    this.hash = this.computeHash();
  }
}

// Feature-specific subclass
class RenderablePolyomino extends CanonicalPolyomino {
  toCanvas(ctx, size) { /* ... */ }
  toSVG() { /* ... */ }
  toASCII() { /* ... */ } // Rock layer
}
```

### 5. Enum Typing (Phase Space)
```typescript
// TypeScript enums for combinatorial phase space
enum RoomClass {
  YANG_4_YIN_8 = 'yang-4-yin-8',
  YANG_6_YIN_6 = 'yang-6-yin-6',
  YANG_8_YIN_4 = 'yang-8-yin-4',
  YANG_10_YIN_2 = 'yang-10-yin-2',
}

enum PlacementStrategy {
  YANG_FIRST = 'yang-first',
  YIN_FIRST = 'yin-first',
  TURN_TAKING = 'turn-taking',
}

enum ViewMode {
  GRID = 'grid',
  DETAIL = 'detail',
  COMPARISON = 'comparison',
}

// Phase space navigation
type NavigationState = {
  roomClass: RoomClass;
  shapeIndex: number;
  viewMode: ViewMode;
  placementStrategy?: PlacementStrategy;
  placementIndex?: number;
};
```

### 6. Shared State Management
```javascript
// Centralized store (reactive, observable)
class StateStore {
  constructor() {
    this.state = {
      shapes: [],
      currentIndex: 0,
      viewMode: 'grid',
      // ... all UI state
    };
    this.listeners = [];
  }
  
  subscribe(listener) {
    this.listeners.push(listener);
  }
  
  setState(updates) {
    Object.assign(this.state, updates);
    this.listeners.forEach(fn => fn(this.state));
  }
}

// UI components subscribe
const store = new StateStore();
store.subscribe(state => {
  document.getElementById('shape-counter').textContent = 
    `${state.currentIndex + 1} of ${state.shapes.length}`;
});
```

### 7. Declarative/Imperative Separation
```javascript
// DECLARATIVE: What, not how
const config = {
  roomClass: 'yang-8-yin-4',
  maxShapes: 100,
  viewMode: 'grid',
  pagination: { pageSize: 9 },
  hotkeys: {
    'ArrowLeft': 'previousShape',
    'ArrowRight': 'nextShape',
    'g': 'toggleGrid',
    'm': 'toggleMobs',
  },
};

// IMPERATIVE: How (execution layer)
class Application {
  constructor(config) {
    this.config = config;
    this.store = new StateStore();
    this.initializeHotkeys(config.hotkeys);
    this.enumerateShapes(config.roomClass, config.maxShapes);
  }
  
  initializeHotkeys(mapping) {
    Object.entries(mapping).forEach(([key, action]) => {
      Hotkeys.register(key, () => this[action]());
    });
  }
}
```

---

## UI/UX Requirements

### Photoshop-Level Dockability

#### Pane System
```
Desktop Layout:
┌─────────────────────────────────────┐
│ Header (fixed)                      │
├──────┬──────────────────────┬───────┤
│      │                      │       │
│ Left │     Main Canvas      │ Right │
│ Dock │                      │ Dock  │
│      │                      │       │
├──────┴──────────────────────┴───────┤
│ Footer (status bar)                 │
└─────────────────────────────────────┘

Dockable Panes:
- Navigation (shape list)
- Statistics (area, perimeter, holes)
- Mob Placement (strategy, visibility)
- History (visited shapes)
- Bookmarks (starred shapes)
- Export (PNG, SVG, JSON)
```

#### Docking Behaviors
- **Drag to dock**: Pane headers draggable to any edge
- **Tab groups**: Multiple panes in same dock (tabbed interface)
- **Resize**: Drag dividers to resize panes
- **Collapse**: Click header to collapse/expand
- **Float**: Double-click header to float as modal
- **Persist**: Save layout to localStorage

### Hotkey System

#### Navigation
- `←/→`: Previous/Next shape
- `↑/↓`: Previous/Next placement
- `Home/End`: First/Last shape
- `PageUp/PageDown`: Previous/Next page (9 shapes)

#### View Modes
- `G`: Toggle grid view
- `D`: Toggle detail view
- `C`: Toggle comparison mode
- `F`: Fullscreen

#### Mob Placement
- `M`: Toggle mob visibility
- `S`: Cycle placement strategy
- `E`: Enumerate placements
- `R`: Reset placements

#### Panes
- `Cmd+1-9`: Focus pane 1-9
- `Cmd+W`: Close active pane
- `Cmd+Shift+P`: Command palette (search all actions)

#### Bookmarks
- `B`: Bookmark current shape
- `Shift+B`: View bookmarks
- `Cmd+1-9`: Jump to bookmark 1-9

### Mobile Gestures

#### Touch Interactions
- **Swipe left/right**: Navigate shapes
- **Swipe up/down**: Navigate placements
- **Pinch zoom**: Scale canvas
- **Two-finger rotate**: Rotate shape view
- **Long press**: Show context menu
- **Double tap**: Toggle fullscreen

#### Orientation Handling
```javascript
// Portrait: Vertical scroll, stacked panes
@media (orientation: portrait) {
  .pane-system {
    flex-direction: column;
  }
  .shape-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

// Landscape: Horizontal split, sidebar docks
@media (orientation: landscape) {
  .pane-system {
    flex-direction: row;
  }
  .shape-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

// Orientation change handler
window.addEventListener('orientationchange', () => {
  store.setState({ 
    layout: getLayoutForOrientation(screen.orientation.angle) 
  });
  reflowPanes();
});
```

---

## Technology Stack

### Core Technologies
- **HTML5**: Semantic markup, forms, validation
- **CSS3**: Grid, Flexbox, Custom Properties, Container Queries
- **Vanilla JS**: ES6+ modules, Web Components
- **HTMX**: HTML-driven interactivity (optional enhancement)
- **TypeScript**: Enum typing, phase space (compile to JS)

### Enhancement Libraries
- **Canvas API**: Shape rendering only
- **Web Workers**: Background enumeration
- **IndexedDB**: Client-side caching
- **Service Worker**: Offline support (PWA)
- **Intersection Observer**: Lazy loading
- **Resize Observer**: Responsive canvas sizing

### Build Tools
- **Vite**: Dev server, HMR, build optimization
- **PostCSS**: CSS preprocessing, autoprefixer
- **TypeScript Compiler**: Enum generation
- **Prettier**: Code formatting
- **ESLint**: Linting

---

## File Structure (v2)

```
web-designer-v2/
├── index.html              # Rock layer (works without CSS/JS)
├── src/
│   ├── core/               # Domain logic (reuse from v1)
│   │   ├── shape/
│   │   │   ├── enumerate.js
│   │   │   ├── canonicalize.js
│   │   │   ├── transform.js
│   │   │   └── validate.js
│   │   ├── mob/
│   │   │   ├── generate-placements.js
│   │   │   ├── validate-placement.js
│   │   │   └── count-combinations.js
│   │   └── room/
│   │       ├── classify.js
│   │       └── derive-area.js
│   ├── state/              # Shared state
│   │   ├── store.js
│   │   ├── shape-store.js
│   │   ├── placement-store.js
│   │   └── ui-store.js
│   ├── ui/                 # Presentation
│   │   ├── components/
│   │   │   ├── shape-grid/
│   │   │   │   ├── ShapeGrid.html
│   │   │   │   ├── ShapeGrid.css
│   │   │   │   └── ShapeGrid.js
│   │   │   ├── shape-card/
│   │   │   │   ├── ShapeCard.html
│   │   │   │   ├── ShapeCard.css
│   │   │   │   └── ShapeCard.js
│   │   │   └── mob-overlay/
│   │   │       ├── MobOverlay.html
│   │   │       ├── MobOverlay.css
│   │   │       └── MobOverlay.js
│   │   └── layouts/
│   │       ├── mobile-portrait.css
│   │       ├── mobile-landscape.css
│   │       ├── tablet.css
│   │       └── desktop.css
│   ├── features/           # User-facing features
│   │   ├── navigation/
│   │   │   ├── paginate.js
│   │   │   ├── deep-link.js
│   │   │   └── history.js
│   │   ├── filtering/
│   │   │   ├── by-area.js
│   │   │   └── by-balance.js
│   │   ├── bookmarks/
│   │   │   ├── save.js
│   │   │   └── load.js
│   │   └── export/
│   │       ├── to-png.js
│   │       ├── to-svg.js
│   │       └── to-json.js
│   ├── infrastructure/     # Technical concerns
│   │   ├── canvas/
│   │   │   ├── render-thumbnail.js
│   │   │   ├── render-detail.js
│   │   │   └── render-ascii.js
│   │   ├── storage/
│   │   │   ├── local-storage.js
│   │   │   └── indexed-db.js
│   │   ├── hotkeys/
│   │   │   ├── register.js
│   │   │   └── execute.js
│   │   └── docking/
│   │       ├── dock-manager.js
│   │       ├── drag-handler.js
│   │       └── layout-persist.js
│   └── types/              # TypeScript definitions
│       ├── enums.ts
│       ├── phase-space.ts
│       └── state.ts
├── assets/
│   ├── css/
│   │   ├── reset.css
│   │   ├── variables.css
│   │   ├── base.css        # Rock layer
│   │   ├── snake.css       # CSS enhancement
│   │   └── disco-horse.css # Full experience
│   └── js/
│       └── polyfills.js
├── docs/
│   ├── REQUIREMENTS.md     # This file
│   ├── ARCHITECTURE.md
│   └── API.md
└── tests/
    ├── unit/
    ├── integration/
    └── e2e/
```

---

## Success Criteria

### Rock Layer (Base)
✅ Works in Lynx text browser  
✅ Works without CSS  
✅ Works without JavaScript  
✅ Screen reader navigable  
✅ All shapes accessible via links  

### Snake Layer (CSS)
✅ Responsive grid on all devices  
✅ Orientation-aware layout  
✅ Touch targets ≥44px  
✅ Fluid typography  
✅ High contrast mode  

### Disco Horse Layer (Full)
✅ Canvas rendering for thumbnails  
✅ Hotkeys for all actions  
✅ Dockable panes (Photoshop-level)  
✅ Touch gestures (swipe, pinch, rotate)  
✅ 60fps animations  
✅ Offline PWA support  

---

## Next Steps

1. **Design Phase**: Create wireframes for each layer (Rock → Snake → Horse)
2. **Architecture Phase**: Document API contracts, state flow, event handling
3. **Prototype Phase**: Build Rock layer first (static HTML), validate with user
4. **Iteration**: Add Snake layer (CSS), then Disco Horse (JS), validating each

**Philosophy**: Each layer must work perfectly before adding the next. Rock must be unbreakable.
