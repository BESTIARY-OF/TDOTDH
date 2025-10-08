/**
 * TDOTDH MobPlacement
 * 
 * Represents a single mob placed in a room.
 */

class MobPlacement {
    constructor(mobType, cell, orientation = 0) {
        this.mobType = mobType;
        this.cell = cell;
        this.orientation = orientation; // For triangles: 0=NE, 1=SE, 2=SW, 3=NW
    }

    /**
     * Check if this is a triangle mob
     */
    isTriangle() {
        return this.mobType === MobType.TRIANGLE || 
               this.mobType === MobType.YIN_APPENDAGE;
    }

    /**
     * Check if this is a square mob
     */
    isSquare() {
        return this.mobType === MobType.SQUARE || 
               this.mobType === MobType.YANG_DISCIPLE ||
               this.mobType === MobType.AVATAR;
    }

    /**
     * Get area occupied (1.0 for squares, 0.5 for triangles)
     */
    getArea() {
        return this.isTriangle() ? 0.5 : 1.0;
    }

    /**
     * Clone this placement
     */
    clone() {
        return new MobPlacement(this.mobType, this.cell.clone(), this.orientation);
    }
}
