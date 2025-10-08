/**
 * TDOTDH Configurations
 * 
 * Room and Dungeon configuration classes.
 */

/**
 * Represents a complete room configuration (shape + mobs)
 */
class RoomConfiguration {
    constructor(roomClass, shape, mobPlacements = []) {
        this.roomClass = roomClass;
        this.shape = shape;
        this.mobPlacements = mobPlacements;
    }

    /**
     * Get mob composition (count by type)
     */
    getMobComposition() {
        const composition = {
            squares: 0,
            triangles: 0,
            bisected: 0
        };

        for (const placement of this.mobPlacements) {
            if (placement.mobType === MobType.BISECTED_SQUARE) {
                composition.bisected++;
            } else if (placement.isSquare()) {
                composition.squares++;
            } else if (placement.isTriangle()) {
                composition.triangles++;
            }
        }

        return composition;
    }

    /**
     * Validate room configuration against constraints
     */
    isValid() {
        // Check mob count
        const composition = this.getMobComposition();
        const totalMobs = composition.squares + composition.triangles + composition.bisected;
        
        // Most rooms have 12 mobs (except nucleus and lobby)
        if (this.roomClass !== RoomClass.NUCLEUS && 
            this.roomClass !== RoomClass.LOBBY && 
            totalMobs !== 12) {
            return false;
        }

        // Check area constraint
        const totalArea = composition.squares + 
                         (composition.triangles * 0.5) + 
                         (composition.bisected);
        
        if (totalArea !== this.shape.area()) {
            return false;
        }

        // Check mob placement doesn't exceed shape bounds
        for (const placement of this.mobPlacements) {
            if (!this.shape.cells.has(placement.cell.key())) {
                return false;
            }
        }

        return true;
    }
}

/**
 * Represents a complete dungeon with all 11 rooms
 */
class DungeonConfiguration {
    constructor() {
        this.rooms = new Map(); // roomNumber -> RoomConfiguration
        this.nucleusPosition = null; // GridCell
        this.exitPosition = null; // GridCell
    }

    /**
     * Add a room to the dungeon
     */
    addRoom(roomNumber, configuration) {
        this.rooms.set(roomNumber, configuration);
    }

    /**
     * Get total mob count
     */
    getTotalMobs() {
        let total = 0;
        for (const config of this.rooms.values()) {
            const comp = config.getMobComposition();
            total += comp.squares + comp.triangles + comp.bisected;
        }
        return total;
    }

    /**
     * Get total area
     */
    getTotalArea() {
        let total = 0;
        for (const config of this.rooms.values()) {
            total += config.shape.area();
        }
        return total;
    }

    /**
     * Validate complete dungeon
     */
    isValid() {
        // Must have exactly 11 rooms (0-10)
        if (this.rooms.size !== 11) return false;

        // Must have 122 total mobs
        if (this.getTotalMobs() !== 122) return false;

        // Must have 100 total area
        if (this.getTotalArea() !== 100) return false;

        // Must have entrance and exit
        if (!this.nucleusPosition || !this.exitPosition) return false;

        // Each room must be valid
        for (const config of this.rooms.values()) {
            if (!config.isValid()) return false;
        }

        return true;
    }
}
