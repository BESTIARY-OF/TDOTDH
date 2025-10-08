/**
 * TDOTDH Shape Enumerator - Core Algorithm
 * 
 * Generates all unique contiguous shapes via backtracking.
 */

class ShapeEnumerator {
    constructor() {
        this.shapes = [];
        this.canonicalForms = new Set();
        this.transforms = new ShapeTransforms();
        this.analysis = new ShapeAnalysis();
    }

    /**
     * Generate all contiguous shapes with given area
     */
    enumerateShapes(targetArea, maxWidth = 20, maxHeight = 20) {
        console.log(`[ShapeEnumerator] Starting enumeration for area ${targetArea}...`);
        this.shapes = [];
        this.canonicalForms = new Set();

        const startCell = new GridCell(0, 0);
        const startShape = new RoomShape([startCell]);

        console.log(`[ShapeEnumerator] Calling _buildShapes...`);
        this._buildShapes(startShape, targetArea, maxWidth, maxHeight);

        console.log(`[ShapeEnumerator] Generated ${this.shapes.length} unique shapes for area ${targetArea}`);
        return this.shapes;
    }

    /**
     * Recursive backtracking to build shapes
     */
    _buildShapes(currentShape, targetArea, maxWidth, maxHeight) {
        // Limit for fast UI - area-10 has ~4500 total polyominoes
        // Stopping at 100 for prototype responsiveness
        if (this.shapes.length >= 100) {
            if (this.shapes.length === 100) {
                console.log('[ShapeEnumerator] Reached 100 shapes limit (for performance). Use smaller area or optimize algorithm.');
            }
            return;
        }

        // Base case: reached target area
        if (currentShape.area() === targetArea) {
            const canonical = this.transforms.getCanonicalForm(currentShape);
            if (!this.canonicalForms.has(canonical)) {
                this.canonicalForms.add(canonical);
                this.shapes.push(currentShape.clone());
                
                // Progress logging every 100 shapes
                if (this.shapes.length % 100 === 0) {
                    console.log(`[ShapeEnumerator] Found ${this.shapes.length} shapes so far...`);
                }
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
            
            this._buildShapes(newShape, targetArea, maxWidth, maxHeight);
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
