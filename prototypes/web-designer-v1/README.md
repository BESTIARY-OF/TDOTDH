# TDOTDH Web Designer Prototype v1

## Overview
First prototype of the TDOTDH dungeon designer web application. This is a proof-of-concept implementation focusing on core functionality and user experience validation.

## Goals
- [ ] Render 10x10 graph paper grid
- [ ] Enable room shape drawing with area constraints
- [ ] Implement basic contiguity validation
- [ ] Demonstrate YAML configuration export
- [ ] Test user interaction patterns

## Technology Stack
- **Frontend**: Vanilla HTML5/CSS3/JavaScript (no framework dependencies)
- **Graphics**: HTML5 Canvas for graph paper rendering
- **Data**: JSON/YAML for configuration management
- **Math**: Custom combinatorics functions

## Project Structure
```
web-designer-v1/
├── index.html              ← Main application page
├── src/
│   ├── core/
│   │   ├── GraphRenderer.js    ← Canvas drawing system
│   │   ├── RoomDesigner.js     ← Room creation logic
│   │   ├── ConstraintSolver.js ← Validation algorithms
│   │   └── ConfigManager.js    ← YAML export/import
│   ├── ui/
│   │   ├── ToolPanel.js        ← Design tool controls
│   │   ├── PropertyEditor.js   ← Room property editing
│   │   └── ConfigViewer.js     ← YAML preview panel
│   └── math/
│       ├── Combinatorics.js    ← C(n,k) calculations
│       ├── Geometry.js         ← Shape validation
│       └── Symmetry.js         ← Symmetry operations
├── assets/
│   ├── styles/
│   │   ├── main.css            ← Application styling
│   │   └── graph-paper.css     ← Grid visualization
│   └── icons/
│       └── tools/              ← UI icons
├── config/
│   ├── examples/
│   │   ├── great-hall.yaml     ← Example room configurations
│   │   ├── treasure-room.yaml
│   │   └── corridor.yaml
│   └── schemas/
│       ├── room-schema.yaml    ← Configuration validation
│       └── dungeon-schema.yaml
├── tests/
│   ├── unit/                   ← JavaScript unit tests
│   ├── integration/            ← Full workflow tests
│   └── examples/               ← Test configurations
└── docs/
    ├── user-guide.md           ← User documentation
    ├── api-reference.md        ← Developer reference
    └── design-decisions.md     ← Architecture notes
```

## Key Features

### Graph Paper Renderer
- 10x10 grid with 1-inch square visualization
- Zoom and pan capabilities
- Grid snap for precise placement
- Visual feedback for valid/invalid placements

### Room Designer
- Click-and-drag room shape creation
- Real-time area calculation and display
- Contiguity validation with visual feedback
- Symmetry constraint enforcement

### Constraint System
- Area validation (A=10 example implementation)
- Single boundary contiguity checking
- Bilateral symmetry options
- Custom constraint rule engine

### Configuration Export
- YAML format configuration generation
- Room template saving and loading
- Dungeon composition export
- Human-readable configuration format

## Mathematical Implementation

### Combinatorics Module
```javascript
// Example: Calculate room placement combinations
function calculateRoomPlacements(availableSquares, roomArea) {
    return combination(availableSquares, roomArea);
}

// C(n,k) = n! / (k! * (n-k)!)
function combination(n, k) {
    if (k > n) return 0;
    if (k === 0) return 1;
    return factorial(n) / (factorial(k) * factorial(n - k));
}
```

### Contiguity Validation
```javascript
// Check if room squares form single connected component
function validateContiguity(roomSquares) {
    return hasOnlyOneBoundary(roomSquares) &&
           isConnectedComponent(roomSquares);
}
```

### Symmetry Operations
```javascript
// Apply bilateral symmetry constraint
function enforceBilateralSymmetry(roomShape, axis) {
    return mirrorShape(roomShape, axis);
}
```

## Development Phases

### Phase 1: Core Rendering (Week 1)
- HTML5 Canvas graph paper implementation
- Basic click-to-place square functionality
- Grid visualization and interaction

### Phase 2: Room Logic (Week 2)
- Room shape creation and editing
- Area constraint validation
- Contiguity checking algorithms

### Phase 3: Configuration (Week 3)
- YAML export/import functionality
- Room template system
- Configuration validation

### Phase 4: Polish (Week 4)
- User interface improvements
- Error handling and feedback
- Documentation and examples

## Success Criteria
- [ ] Can create valid 10-square room configurations
- [ ] Exports working YAML configurations
- [ ] User can understand interface without documentation
- [ ] Mathematical constraints properly enforced
- [ ] Performance adequate for real-time interaction

## Known Limitations (Prototype)
- Single room design only (no multi-room dungeons)
- Limited room types and constraints
- No save/load persistence
- Basic UI without advanced features
- No game engine integration

## Next Steps
After prototype validation:
1. **User Testing**: Gather feedback on interaction patterns
2. **Performance Analysis**: Identify bottlenecks for optimization
3. **Feature Planning**: Prioritize additional capabilities
4. **Architecture Design**: Plan production implementation structure

---

**Status**: Prototype Planning
**Timeline**: 4 weeks development + 1 week testing
**Team**: Single developer (rapid prototyping)
**Success Metric**: Demonstrable room design workflow
