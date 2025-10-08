# TDOTDH System Specification - Foundational Constraints

**Source**: User specification (October 8, 2025)
**Purpose**: Define the actual combinatorial dungeon system before implementation

---

## Core Hierarchy

### Dungeon Level
- Each **dungeon cell** contains **10 rooms** (Room 0 through Room 10)
- Dungeon placement: **100 choices** for nucleus placement on grid

### Room Level Structure

**Room 0: Nucleus**
- Contains: Avatar in nucleus
- Special: Two **yin appendages** extend as triangles (1/2 area each) into Room 1
- Purpose: Avatar origin point

**Room 1: Lobby**
- Contains: **12 yang disciples** (squares)
- Special: These disciples "emanate through all later rooms"
- Purpose: Foundation that propagates forward

**Rooms 0-10: Complete Structure**

| Room | Area | Squares | Triangles | Mobs | Special |
|------|------|---------|-----------|------|---------|
| 0    | 1    | 1       | 2         | 3    | Avatar (entrance/descent) + 2 yin appendages |
| 1    | 13   | 12      | 2         | 14   | Lobby + 12 yang disciples + 2 yin (from Room 0) |
| 2    | 10   | 8       | 4         | 12   | Emanation aspect of disciples |
| 3    | 8    | 4       | 8         | 12   | Emanation aspect of disciples |
| 4    | 10   | 8       | 4         | 12   | Emanation aspect of disciples |
| 5    | 8    | 4       | 8         | 12   | Emanation aspect of disciples |
| 6    | 10   | 8       | 4         | 12   | Emanation aspect of disciples |
| 7    | 9    | 6       | 6         | 12   | Emanation aspect of disciples |
| 8    | 10   | 8       | 4         | 12   | Emanation aspect of disciples |
| 9    | 10   | 8       | 4         | 12   | Emanation aspect of disciples |
| 10   | 11   | 10      | 2         | 12   | Emanation aspect of disciples + exit (ascent) |

**Totals**:
- **Total Area**: 100 squares (1 + 13 + 10 + 8 + 10 + 8 + 10 + 9 + 10 + 10 + 11)
- **Total Mobs**: 122 (3 + 12 + 12×9)
- **Inner Circle**: 14 mobs (avatar + 2 yin + 12 yang)
- **Emanations**: 108 mobs (12 per room × 9 rooms)

---

## Pattern Recognition: Room Classes

### Special Rooms (Unique)
- **Room 0 (Nucleus)**: Area-1, 1 square + 2 triangles, avatar entrance
- **Room 1 (Lobby)**: Area-13, 12 squares + 2 triangles (from Room 0)
- **Room 10 (Exit)**: Area-11, 10 squares + 2 triangles, contains exit square

### Standard Rooms (By Area Class)
**Area-8 Rooms** (Triangle-heavy, Yin-dominant):
- Rooms 3, 5: 4 squares, 8 triangles (12 mobs each)

**Area-9 Rooms** (Balanced):
- Room 7: 6 squares, 6 triangles (12 mobs)

**Area-10 Rooms** (Square-heavy, Yang-dominant):
- Rooms 2, 4, 6, 8, 9: 8 squares, 4 triangles (12 mobs each)

### By Mob Composition Pattern
- **8-4 Pattern** (5 rooms): 8 squares, 4 triangles → Rooms 2, 4, 6, 8, 9
- **4-8 Pattern** (2 rooms): 4 squares, 8 triangles → Rooms 3, 5
- **6-6 Pattern** (1 room): 6 squares, 6 triangles → Room 7
- **10-2 Pattern** (1 room): 10 squares, 2 triangles → Room 10 (with exit)

### Yin/Yang Progression
**Yang-Dominant Descent** (Rooms 2-6):
- Room 2: 8 yang, 4 yin
- Room 3: 4 yang, 8 yin (yin peak)
- Room 4: 8 yang, 4 yin
- Room 5: 4 yang, 8 yin (yin peak)
- Room 6: 8 yang, 4 yin

**Balance Point** (Room 7):
- Room 7: 6 yang, 6 yin (perfect equilibrium)

**Yang Ascent** (Rooms 8-10):
- Room 8: 8 yang, 4 yin
- Room 9: 8 yang, 4 yin
- Room 10: 10 yang, 2 yin (yang peak, approaching exit)

---

## Generation Process

### Step 1: Nucleus Placement
- **100 choices** for nucleus (Room 0) placement on dungeon grid
- Nucleus is the origin point for all construction

### Step 2: Room 1 Adjacency
- Room 1 (Lobby) **must adjoin** Room 0 (Nucleus)
- **Some number of choices** for Room 1 placement (depends on nucleus position)
- Two yin appendages from Room 0 extend into Room 1

### Step 3: Room Boundary Extension
- Starting at the nucleus, **extend room boundaries**
- Each subsequent room (2-10) must connect to the structure
- Process: Define spatial shape of each room on graph paper

### Step 4: Mob Population Strategy
Population order affects combinatorics:
- **Yang first**: Place squares before triangles
- **Yin first**: Place triangles before squares
- **Turn-taking**: Alternate between square and triangle placement
- **Random**: Non-deterministic placement order

**Key Insight**: "Once a first mob is placed, depending on rules, next mob placements are reduced" - Each placement constrains future options

### Step 5: Door Placement
- Doors placed **between rooms** after mob placement
- **Variant**: Could place doors BEFORE mob placement (order matters)
- Connects Room 0 → 1 → 2 → ... → 10

---

## Combinatorial Queries

### Supernal to Specific (Top-Down)
Given a set of rules:
1. **How many nucleus placements?** (100)
2. **How many Room 1 adjacencies per nucleus?** (varies by position)
3. **How many room shape configurations?** (for each room class)
4. **How many mob placement orders?** (given population strategy)
5. **How many door configurations?** (connecting N rooms)

**Result**: Total number of unique dungeons from these rules

### Specific to Supernal (Bottom-Up)
Given a specific dungeon instance:
1. **What nucleus position was chosen?** (1 of 100)
2. **What Room 1 adjacency was chosen?** (1 of N options)
3. **What room shapes were used?** (show the class it came from)
4. **What mob order was used?** (yang-first? yin-first?)
5. **What door placement was chosen?** (variant A or B?)

**Result**: Show the "more supernal combinatorics it is selected from"

### Horizontal Exploration (Alternatives)
Given a specific dungeon instance:
1. Fix nucleus position, vary Room 1 adjacency → N alternatives
2. Fix room boundaries, vary mob order → M alternatives
3. Fix mobs, vary door placement → K alternatives

**Result**: "See all resulting forms that can be made by a given set of rules"

---

## CLARIFIED: Core System Rules

### Room 0 and Room 1 (The Inner Circle)
**Total: 14 squares**
- **1 square**: Avatar in nucleus (Room 0 entrance - "descent", stairs down in rogue)
- **1 square equivalent**: 2 yin appendages (triangles, each 1/2 square)
- **12 squares**: Yang disciples in Room 1 (lobby)

**Inner Circle Structure**:
- Nucleus (Room 0) = Kether of Kether (highest emanation)
- Room 1 = Lobby containing 12 disciples
- All 12 disciples are yang, but guided by 2 yin appendages

### Triangle Geometry
- **All triangles = 1/2 square** in the 100-cell system
- **Bisection rule**: When triangles move first, squares may need to bisect into 2 triangles to fill space
  - Physical body: 2 triangles occupying the square
  - Mental body: Still counts as 1 square
  - This is a geometric constraint, not metaphysical

### Mob System (122 total mobs)
**Room 0-1 (Inner Circle)**: 14 mobs
- 1 avatar (square, in nucleus)
- 2 yin appendages (triangles)
- 12 yang disciples (squares)

**Rooms 2-10 (Emanations)**: 108 mobs (12 per room type)
- Each of the 12 mobs in rooms 2-10 is an **aspect** of one inner circle disciple
- Relationship: Subclass, delegate, or other polymorphism
- Can be yin or yang in emanation
- All guided by the 2 yin appendages

**Total**: 1 + 2 + 12 + (9 rooms × 12 mobs) = 122 mobs

### Special Squares
- **Entrance** (Descent): Nucleus square in Room 0 = "Kether of Kether" (stairs down)
- **Exit** (Ascent): One square in Room 10 = "Malkuth of Malkuth" (stairs up)
- **No other objects**: Only avatar + 122 mobs occupy squares

### Mob Placement Constraints
- **Order matters**: Previously placed mobs (in turn order) restrict later placements
- **No other constraints**: Only geometric (available squares) and order-based
- **Bisection possible**: Squares can split into 2 triangles when needed

### Emanation Metaphysics (Not for Pure Geometry)
- 12 disciples (yang) guided by 2 yin appendages
- Rooms 2-10 mobs are emanations/aspects of the 12 disciples
- Kabbalistic structure: Kether → Malkuth descent
- **Important**: Metaphysics separate from combinatorial geometry

---

## Implementation Strategy

### Phase 1: Room Shape Designer
Focus on Room 2-10 shape generation:
1. For each room class (by area), enumerate all contiguous shapes
2. Display shape on graph paper grid
3. Show combinatorics: "This is 1 of N possible Area-10 shapes"

### Phase 2: Mob Placement
Given a room shape:
1. Enumerate all ways to place X squares and Y triangles
2. Support different strategies (yang-first, yin-first, turn-taking)
3. Show reduced options after each placement

### Phase 3: Dungeon Assembly
Connect rooms into dungeon:
1. Place nucleus (100 options)
2. Place Room 1 adjacent to nucleus (N options)
3. Extend rooms 2-10 (combinatorial explosion)
4. Place doors between rooms

### Phase 4: Combinatorial Browser
Navigate the combinatorial space:
1. Given instance → show parent combinatorics (supernal)
2. Given rules → show all possible instances (specific)
3. Given instance → show alternatives (horizontal exploration)

---

## What the Prototype Should Actually Do

### Immediate Goal (MVP)
1. **Room Shape Designer**:
   - User selects room class (e.g., "Area-10")
   - System shows ALL valid contiguous shapes with area=10
   - User can browse through enumerated options

2. **Mob Placement Visualizer**:
   - Given a room shape, user selects mob composition (e.g., "8 squares, 4 triangles")
   - System shows placement options given strategy
   - User can see how first placement constrains later options

3. **Combinatorial Display**:
   - Always show: "This is option M of N total options"
   - Always show: "Parent class: Area-10 rooms"
   - Always show: "Next step has K remaining options"

### NOT in MVP
- ❌ Full dungeon assembly (too complex for prototype)
- ❌ Door placement (comes after room + mob basics)
- ❌ Nucleus/Room 1 special cases (start with simpler rooms)
- ❌ Real-time drawing (enumerate first, draw later)

---

## Next Steps

1. **Clarify ambiguities** with user (questions above)
2. **Design room shape enumerator** (combinatorial algorithm)
3. **Build shape browser UI** (show all Area-10 shapes)
4. **Add mob placement** (constrained combinatorics)
5. **Test with actual math** (validate counts match theory)

---

**Status**: Specification extracted from user, ready for clarification
**Purpose**: Understand BEFORE building (avoid premature implementation)
**Next**: Get user answers to questions, then rebuild prototype correctly
