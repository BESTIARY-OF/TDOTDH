# TDOTDH Configuration Framework

## Vision
A Hydra-inspired YAML configuration system enabling infinite game variations through inheritance, overrides, and compositional rule definition.

## Core Principles

### 1. Configuration Inheritance
```yaml
# Base room configuration
defaults:
  - room_base
  - _self_

room_base:
  area: 1
  constraints:
    contiguity: single_boundary
    symmetry: none
    min_width: 1
    max_width: 10

# Specific room type inheriting from base
great_hall:
  defaults:
    - room_base
    - _self_

  area: 10
  constraints:
    symmetry: bilateral_x
    preferred_shapes: [H_form, cross]
```

### 2. Compositional Override System
```yaml
# Game variant through configuration changes
game_variants:
  classic_roguelike:
    defaults:
      - base_game
      - _self_

    rules:
      room_count: 9
      connectivity: high
      difficulty: progressive

  puzzle_dungeon:
    defaults:
      - classic_roguelike
      - _self_

    rules:
      room_count: 4
      connectivity: minimal
      difficulty: static
      special_mechanics: [teleport, phase_shift]
```

### 3. Constraint Composition
```yaml
# Constraint rule definitions
constraints:
  # Mathematical constraints
  area_constraints:
    min_area: 1
    max_area: 25
    total_area_budget: 100

  # Geometric constraints
  shape_constraints:
    contiguity: single_boundary
    convexity: optional
    symmetry_types: [none, bilateral_x, bilateral_y, rotational_4]

  # Placement constraints
  placement_constraints:
    overlap: forbidden
    adjacency: [touching_allowed, gaps_allowed]
    boundary_touching: required

  # Game logic constraints
  gameplay_constraints:
    entry_points: [1, 2, 3, 4]
    exit_requirements: door_or_stair
    mob_capacity: area_based
```

## Configuration Schema Hierarchy

### Level 1: Mathematical Foundations
```yaml
# combinatorics.yaml
math_config:
  grid_size: [10, 10]
  total_squares: 100
  available_squares: ${math_config.total_squares}

  calculations:
    room_placements: "C(available_squares, room_area)"
    mob_placements: "C(room_squares, mob_count)"
    door_placements: "P(boundary_squares, door_count)"
```

### Level 2: Room Type Definitions
```yaml
# room_types.yaml
room_types:
  corridor:
    area: 4
    constraints:
      shape: linear
      min_length: 4
      max_width: 1

  chamber:
    area: 9
    constraints:
      shape: square_or_rectangle
      min_width: 3
      min_height: 3

  great_hall:
    area: 10
    constraints:
      symmetry: bilateral_x
      shape: [H_form, cross, T_form]
      center_required: true
```

### Level 3: Dungeon Composition
```yaml
# dungeon_templates.yaml
dungeon_templates:
  classic_layout:
    room_distribution:
      corridors: 4
      chambers: 4
      great_hall: 1
      treasure_room: 1

    connection_rules:
      min_connections_per_room: 1
      max_connections_per_room: 4
      connectivity_graph: spanning_tree_plus
```

### Level 4: Game Mechanics
```yaml
# game_rules.yaml
game_mechanics:
  mob_placement:
    distribution: area_proportional
    constraints:
      boss_mobs: great_hall_only
      treasure_guards: treasure_room_required
      patrol_mobs: corridor_preferred

  item_placement:
    treasure_density: 0.1  # per square
    equipment_spawns: connection_points
    consumables: random_distribution
```

## Implementation Architecture

### Configuration Processor
```python
class ConfigProcessor:
    def __init__(self, config_root):
        self.config_root = config_root
        self.resolver = HydraResolver()

    def load_config(self, config_name, overrides=None):
        """Load and resolve configuration with inheritance."""
        base_config = self._load_yaml(config_name)
        resolved = self.resolver.resolve_inheritance(base_config)
        if overrides:
            resolved = self.resolver.apply_overrides(resolved, overrides)
        return resolved

    def validate_config(self, config):
        """Validate configuration against schemas."""
        return self.schema_validator.validate(config)

    def explore_config_space(self, base_config, parameter_ranges):
        """Generate configuration variations for exploration."""
        return self.space_explorer.generate_variations(
            base_config, parameter_ranges
        )
```

### Rule Engine
```python
class RuleEngine:
    def __init__(self, config):
        self.constraints = self._load_constraints(config)
        self.validators = self._create_validators()

    def validate_room_placement(self, room_config, dungeon_state):
        """Check if room placement satisfies all constraints."""
        for constraint in self.constraints:
            if not constraint.validate(room_config, dungeon_state):
                return False, constraint.get_violation_message()
        return True, None

    def generate_valid_configurations(self, parameters):
        """Generate all valid configurations within parameters."""
        return self.configuration_generator.generate(
            parameters, self.constraints
        )
```

## Configuration Examples

### Room Shape Configurations
```yaml
# H-shaped great hall
h_shaped_hall:
  area: 10
  shape_definition:
    pattern: |
      ##.##
      ##.##
      #####
      ##.##
      ##.##
    symmetry: bilateral_x
    pivot_point: [2, 2]  # center square

# Cross-shaped chamber
cross_chamber:
  area: 9
  shape_definition:
    pattern: |
      .###.
      .###.
      #####
      .###.
      .###.
    symmetry: rotational_4
    pivot_point: [2, 2]
```

### Constraint Override Examples
```yaml
# Easy mode: relaxed constraints
easy_mode:
  defaults:
    - base_game
    - _self_

  constraints:
    contiguity: relaxed          # Allow multiple boundaries
    overlap: partial_allowed     # Rooms can share squares
    area_budget: unlimited       # No total area constraint

# Hard mode: strict constraints
hard_mode:
  defaults:
    - base_game
    - _self_

  constraints:
    contiguity: strict           # Single connected component only
    symmetry: required           # All rooms must have symmetry
    area_budget: 80             # Limited total area
```

### Game Variant Examples
```yaml
# Puzzle-focused variant
puzzle_variant:
  defaults:
    - base_game
    - _self_

  mechanics:
    room_types: [puzzle_chamber, solution_chamber, hint_corridor]
    victory_condition: solve_all_puzzles
    movement_constraints: limited_backtrack

  room_generation:
    puzzle_chambers: 6
    solution_chambers: 3
    hint_corridors: 3

# Combat-focused variant
combat_variant:
  defaults:
    - base_game
    - _self_

  mechanics:
    room_types: [arena, armory, healing_chamber, boss_lair]
    victory_condition: defeat_boss
    mob_density: high

  room_generation:
    arenas: 4
    armories: 2
    healing_chambers: 2
    boss_lair: 1
```

## Configuration Space Exploration

### Parameter Sweep Configuration
```yaml
# Exploration parameters
exploration:
  parameters:
    room_count: [3, 4, 5, 6, 7, 8, 9]
    symmetry_requirement: [none, bilateral_only, rotational_only, any]
    connectivity: [minimal, moderate, high, complete]

  constraints:
    total_area: [60, 70, 80, 90, 100]
    max_room_size: [8, 10, 12, 15, 20]

  output:
    format: batch_yaml
    validation: full
    metrics: [complexity, solvability, aesthetic_score]
```

### Automated Variant Generation
```yaml
# Rule-based variant generation
variant_generator:
  base_templates: [classic, puzzle, combat, exploration]

  modification_rules:
    difficulty_scaling:
      easy: [+area_budget, +healing_items, -mob_density]
      hard: [-area_budget, -healing_items, +mob_density, +puzzle_complexity]

    theme_variations:
      dungeon: [stone_walls, torch_lighting, medieval_mobs]
      sci_fi: [metal_walls, neon_lighting, robot_mobs]
      nature: [cave_walls, crystal_lighting, beast_mobs]
```

## Integration Points

### Web Designer Integration
- Live configuration preview in web interface
- Real-time constraint validation
- Interactive parameter adjustment
- Visual configuration space exploration

### Game Engine Integration
- Runtime configuration loading
- Dynamic rule modification
- Save/load game state with configuration
- Mod support through configuration overrides

---

**Status**: Framework Design
**Implementation**: Configuration processor and rule engine
**Priority**: Core system for all TDOTDH components
