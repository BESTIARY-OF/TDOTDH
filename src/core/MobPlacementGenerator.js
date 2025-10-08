/**
 * TDOTDH Mob Placement System
 * 
 * Handles constraint-based mob placement within room shapes.
 * Supports different placement strategies and tracks combinatorial space.
 */

/**
 * Manages mob placement within a room shape
 */
class MobPlacementGenerator {
    constructor(roomShape, mobComposition) {
        this.roomShape = roomShape;
        this.mobComposition = mobComposition; // { squares: N, triangles: M }
        this.placements = [];
    }

    /**
     * Async generator: yields placement configurations one at a time
     * 
     * @param {PlacementStrategy} strategy - Placement order strategy
     */
    async *generatePlacements(strategy) {
        this.placementCount = 0;

        // Create placement sequence based on strategy
        const sequence = this._createPlacementSequence(strategy);

        // Generate placements recursively
        const currentPlacements = [];
        const availableCells = new Set(this.roomShape.cells);
        
        yield* this._placeMobsAsync(sequence, 0, currentPlacements, availableCells);

        console.log(`Generated ${this.placementCount} placement configurations for ${strategy}`);
    }

    /**
     * Create sequence of mob types to place based on strategy
     */
    _createPlacementSequence(strategy) {
        const sequence = [];

        switch (strategy) {
            case PlacementStrategy.YANG_FIRST:
                // All squares, then all triangles
                for (let i = 0; i < this.mobComposition.squares; i++) {
                    sequence.push(MobType.SQUARE);
                }
                for (let i = 0; i < this.mobComposition.triangles; i++) {
                    sequence.push(MobType.TRIANGLE);
                }
                break;

            case PlacementStrategy.YIN_FIRST:
                // All triangles, then all squares
                for (let i = 0; i < this.mobComposition.triangles; i++) {
                    sequence.push(MobType.TRIANGLE);
                }
                for (let i = 0; i < this.mobComposition.squares; i++) {
                    sequence.push(MobType.SQUARE);
                }
                break;

            case PlacementStrategy.TURN_TAKING:
                // Alternate square and triangle, fallback to remaining type
                const totalMobs = this.mobComposition.squares + this.mobComposition.triangles;
                let squaresLeft = this.mobComposition.squares;
                let trianglesLeft = this.mobComposition.triangles;
                
                for (let i = 0; i < totalMobs; i++) {
                    // Even turns prefer squares, odd turns prefer triangles
                    const preferSquare = (i % 2 === 0);
                    
                    if (preferSquare && squaresLeft > 0) {
                        sequence.push(MobType.SQUARE);
                        squaresLeft--;
                    } else if (!preferSquare && trianglesLeft > 0) {
                        sequence.push(MobType.TRIANGLE);
                        trianglesLeft--;
                    } else if (squaresLeft > 0) {
                        // Fallback: place square if triangles exhausted
                        sequence.push(MobType.SQUARE);
                        squaresLeft--;
                    } else if (trianglesLeft > 0) {
                        // Fallback: place triangle if squares exhausted
                        sequence.push(MobType.TRIANGLE);
                        trianglesLeft--;
                    }
                }
                break;

            default:
                throw new Error(`Unknown strategy: ${strategy}`);
        }

        return sequence;
    }

    /**
     * Async recursive placement - yields configurations as found
     */
    async *_placeMobsAsync(sequence, index, currentPlacements, availableCells) {
        // Base case: all mobs placed
        if (index >= sequence.length) {
            // Check if valid (area constraint satisfied)
            if (this._isValidPlacement(currentPlacements)) {
                this.placementCount++;
                
                // Yield to UI every 50 placements
                if (this.placementCount % 50 === 0) {
                    await new Promise(resolve => setTimeout(resolve, 0));
                }
                
                yield [...currentPlacements];
            }
            return;
        }

        const mobType = sequence[index];

        // Try placing this mob in each available position
        for (const cellKey of availableCells) {
            const [x, y] = cellKey.split(',').map(Number);
            const cell = new GridCell(x, y);

            if (mobType === MobType.SQUARE) {
                // Place square (occupies full cell)
                const placement = new MobPlacement(mobType, cell);
                currentPlacements.push(placement);
                
                const newAvailable = new Set(availableCells);
                newAvailable.delete(cellKey);
                
                yield* this._placeMobsAsync(sequence, index + 1, currentPlacements, newAvailable);
                
                currentPlacements.pop();

            } else if (mobType === MobType.TRIANGLE) {
                // Triangle can be placed in 4 orientations within a cell
                // But only if cell is empty or has room for another triangle
                
                const cellOccupancy = this._getCellOccupancy(currentPlacements, cellKey);

                if (cellOccupancy === 0) {
                    // Empty cell: try all 4 orientations
                    for (let orientation = 0; orientation < 4; orientation++) {
                        const placement = new MobPlacement(mobType, cell, orientation);
                        currentPlacements.push(placement);
                        
                        // Cell still available for another triangle
                        yield* this._placeMobsAsync(sequence, index + 1, currentPlacements, availableCells);
                        
                        currentPlacements.pop();
                    }
                } else if (cellOccupancy === 0.5) {
                    // Half occupied: place second triangle in compatible orientation
                    const existingTriangle = this._getTriangleInCell(currentPlacements, cellKey);
                    const compatibleOrientation = (existingTriangle.orientation + 2) % 4;
                    
                    const placement = new MobPlacement(mobType, cell, compatibleOrientation);
                    currentPlacements.push(placement);
                    
                    // Cell now full, remove from available
                    const newAvailable = new Set(availableCells);
                    newAvailable.delete(cellKey);
                    
                    yield* this._placeMobsAsync(sequence, index + 1, currentPlacements, newAvailable);
                    
                    currentPlacements.pop();
                }
                // If cellOccupancy === 1.0, cell is full, skip
            }
        }
    }

    /**
     * Get current occupancy of a cell (0, 0.5, or 1.0)
     */
    _getCellOccupancy(placements, cellKey) {
        let occupancy = 0;
        for (const placement of placements) {
            if (placement.cell.key() === cellKey) {
                occupancy += placement.getArea();
            }
        }
        return occupancy;
    }

    /**
     * Get triangle in a cell (assumes only one)
     */
    _getTriangleInCell(placements, cellKey) {
        for (const placement of placements) {
            if (placement.cell.key() === cellKey && placement.isTriangle()) {
                return placement;
            }
        }
        return null;
    }

    /**
     * Check if placement is valid (area matches shape)
     */
    _isValidPlacement(placements) {
        let totalArea = 0;
        for (const placement of placements) {
            totalArea += placement.getArea();
        }
        
        // Total occupied area should equal room shape area
        return totalArea === this.roomShape.area();
    }

    /**
     * Count remaining placement options after partial placement
     */
    countRemainingOptions(partialPlacements, strategy) {
        // Create placement sequence
        const fullSequence = this._createPlacementSequence(strategy);
        
        // Count how many mobs already placed
        const placedCount = partialPlacements.length;
        const remaining = fullSequence.slice(placedCount);

        // Calculate available cells
        const availableCells = new Set(this.roomShape.cells);
        for (const placement of partialPlacements) {
            const cellKey = placement.cell.key();
            const occupancy = this._getCellOccupancy(partialPlacements, cellKey);
            if (occupancy >= 1.0) {
                availableCells.delete(cellKey);
            }
        }

        // Estimate remaining combinations (rough approximation)
        // TODO: Improve this calculation
        const k = remaining.length;
        const n = availableCells.size;

        if (k === 0) return 1;
        if (k > n) return 0;

        // Simple combination count (doesn't account for triangles sharing cells)
        return this._combinations(n, k);
    }

    /**
     * Calculate combinations C(n, k)
     */
    _combinations(n, k) {
        if (k > n) return 0;
        if (k === 0 || k === n) return 1;
        
        let result = 1;
        for (let i = 1; i <= k; i++) {
            result *= (n - i + 1) / i;
        }
        return Math.floor(result);
    }

    /**
     * Get placement statistics
     */
    getPlacementStats(placements) {
        const stats = {
            totalPlacements: placements.length,
            squares: 0,
            triangles: 0,
            bisectedSquares: 0,
            uniqueCells: new Set()
        };

        for (const placement of placements) {
            if (placement.isSquare()) {
                stats.squares++;
            } else if (placement.isTriangle()) {
                stats.triangles++;
            }
            stats.uniqueCells.add(placement.cell.key());
        }

        // Count bisected squares (cells with 2 triangles)
        const cellCounts = new Map();
        for (const placement of placements) {
            if (placement.isTriangle()) {
                const key = placement.cell.key();
                cellCounts.set(key, (cellCounts.get(key) || 0) + 1);
            }
        }
        
        for (const count of cellCounts.values()) {
            if (count === 2) {
                stats.bisectedSquares++;
            }
        }

        stats.averageOccupancy = stats.totalPlacements / stats.uniqueCells.size;

        return stats;
    }
}

/**
 * Helper class to analyze placement complexity
 */
class PlacementComplexityAnalyzer {
    /**
     * Estimate total placement configurations
     */
    static estimateTotalPlacements(roomShape, mobComposition, strategy) {
        const area = roomShape.area();
        const squares = mobComposition.squares;
        const triangles = mobComposition.triangles;

        // This is a rough approximation
        // Actual count requires full enumeration

        if (strategy === PlacementStrategy.YANG_FIRST) {
            // Place squares first: C(area, squares) * (2^triangles for orientations)
            const squarePlacements = this._combinations(area, squares);
            const remainingCells = area - squares;
            
            // Triangles can share cells, so this is complex
            // Rough estimate: remaining cells can fit 2*remaining triangles
            const triangleOptions = Math.pow(2, triangles); // orientation choices
            
            return squarePlacements * triangleOptions;
        }

        // Other strategies have different complexity
        return "Complex - requires full enumeration";
    }

    static _combinations(n, k) {
        if (k > n) return 0;
        if (k === 0 || k === n) return 1;
        
        let result = 1;
        for (let i = 1; i <= k; i++) {
            result *= (n - i + 1) / i;
        }
        return Math.floor(result);
    }
}

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        MobPlacementGenerator,
        PlacementComplexityAnalyzer
    };
}
