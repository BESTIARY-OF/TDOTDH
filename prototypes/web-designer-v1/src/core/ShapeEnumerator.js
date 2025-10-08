/**
 * TDOTDH Shape Enumerator - Async Generator Pattern
 * 
 * Yields shapes one at a time instead of collecting all in memory.
 * Allows UI to remain responsive during enumeration.
 */

class ShapeEnumerator {
    constructor() {
        this.canonicalForms = new Set();
        this.transforms = new ShapeTransforms();
        this.analysis = new ShapeAnalysis();
        this.shapeCount = 0;
    }

    /**
     * Async generator: yields shapes one at a time
     */
    async *enumerateShapes(targetArea, maxWidth = 20, maxHeight = 20) {
        console.log(`[ShapeEnumerator] Starting async enumeration for area ${targetArea}...`);
        this.canonicalForms = new Set();
        this.shapeCount = 0;

        const startCell = new GridCell(0, 0);
        const startShape = new RoomShape([startCell]);

        // Yield shapes as they're found
        yield* this._buildShapesAsync(startShape, targetArea, maxWidth, maxHeight);

        console.log(`[ShapeEnumerator] Enumeration complete: ${this.shapeCount} shapes generated`);
    }

    /**
     * Async recursive backtracking - yields shapes as found
     */
    async *_buildShapesAsync(currentShape, targetArea, maxWidth, maxHeight) {
        // Base case: reached target area
        if (currentShape.area() === targetArea) {
            const canonical = this.transforms.getCanonicalForm(currentShape);
            if (!this.canonicalForms.has(canonical)) {
                this.canonicalForms.add(canonical);
                this.shapeCount++;
                
                // Yield to UI every 10 shapes to keep responsive
                if (this.shapeCount % 10 === 0) {
                    await new Promise(resolve => setTimeout(resolve, 0));
                }
                
                yield currentShape.clone();
            }
            return;
        }

        // Prune: exceeded target area
        if (currentShape.area() > targetArea) {
            return;
        }

        // Find all cells adjacent to current shape
        const candidates = this._getGrowthCandidates(currentShape, maxWidth, maxHeight);

        // Try adding each candidate
        for (const candidate of candidates) {
            // Create new shape with added cell (don't mutate current shape)
            const newCells = [...currentShape._cellObjects, candidate];
            const newShape = new RoomShape(newCells);
            
            yield* this._buildShapesAsync(newShape, targetArea, maxWidth, maxHeight);
        }
    }

    /**
     * Get all cells adjacent to current shape that could be added
     */
    _getGrowthCandidates(shape, maxWidth, maxHeight) {
        const candidates = [];
        const candidateKeys = new Set();

        for (const cell of shape.getCells()) {
            for (const adj of cell.getAdjacent()) {
                const key = adj.key();
                
                if (shape.cells.has(key)) continue;
                if (candidateKeys.has(key)) continue;

                const bounds = shape.getBounds();
                if (adj.x < bounds.minX - 1 || adj.x > bounds.maxX + 1) continue;
                if (adj.y < bounds.minY - 1 || adj.y > bounds.maxY + 1) continue;
                
                const newWidth = Math.max(bounds.maxX, adj.x) - Math.min(bounds.minX, adj.x) + 1;
                const newHeight = Math.max(bounds.maxY, adj.y) - Math.min(bounds.minY, adj.y) + 1;
                if (newWidth > maxWidth || newHeight > maxHeight) continue;

                candidates.push(adj);
                candidateKeys.add(key);
            }
        }

        return candidates;
    }

    /**
     * Get shape statistics (delegates to analysis)
     */
    getShapeStats(shape) {
        return this.analysis.getStats(shape);
    }
}
