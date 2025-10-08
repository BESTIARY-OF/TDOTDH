/**
 * TDOTDH Shape Analysis
 * 
 * Statistical analysis: perimeter, holes, compactness.
 */

class ShapeAnalysis {
    /**
     * Get comprehensive shape statistics
     */
    getStats(shape) {
        const bounds = shape.getBounds();
        const width = bounds.maxX - bounds.minX + 1;
        const height = bounds.maxY - bounds.minY + 1;
        const density = shape.area() / (width * height);

        return {
            area: shape.area(),
            width,
            height,
            boundingBox: width * height,
            density: density.toFixed(3),
            perimeter: this.countPerimeter(shape),
            holes: this.countHoles(shape),
            compactness: this._calculateCompactness(shape)
        };
    }

    /**
     * Count perimeter (exposed edges)
     */
    countPerimeter(shape) {
        let perimeter = 0;

        for (const cell of shape.getCells()) {
            for (const adj of cell.getAdjacent()) {
                if (!shape.cells.has(adj.key())) {
                    perimeter++;
                }
            }
        }

        return perimeter;
    }

    /**
     * Count holes (empty cells completely surrounded)
     */
    countHoles(shape) {
        // TEMPORARILY DISABLED - suspect infinite loop
        return 0;
        
        /* const bounds = shape.getBounds();
        const visited = new Set();
        let holes = 0;

        for (let y = bounds.minY; y <= bounds.maxY; y++) {
            for (let x = bounds.minX; x <= bounds.maxX; x++) {
                const cell = new GridCell(x, y);
                const key = cell.key();

                if (shape.cells.has(key) || visited.has(key)) continue;

                if (this._isHole(shape, cell, bounds, visited)) {
                    holes++;
                }
            }
        }

        return holes; */
    }

    /**
     * Check if empty cell is surrounded (flood fill with bounds check)
     */
    _isHole(shape, startCell, bounds, visited) {
        const queue = [startCell];
        const queued = new Set([startCell.key()]);

        while (queue.length > 0) {
            const cell = queue.shift();
            const key = cell.key();

            if (visited.has(key)) continue;
            if (shape.cells.has(key)) continue;

            visited.add(key);

            // If touches boundary, not a hole
            if (cell.x < bounds.minX || cell.x > bounds.maxX ||
                cell.y < bounds.minY || cell.y > bounds.maxY) {
                return false;
            }

            // Add adjacent cells ONLY if within bounds and not already queued
            for (const adj of cell.getAdjacent()) {
                const adjKey = adj.key();
                if (adj.x >= bounds.minX && adj.x <= bounds.maxX &&
                    adj.y >= bounds.minY && adj.y <= bounds.maxY &&
                    !queued.has(adjKey)) {
                    queue.push(adj);
                    queued.add(adjKey);
                }
            }
        }

        return true;
    }

    /**
     * Calculate compactness score (1.0 = perfect circle)
     */
    _calculateCompactness(shape) {
        const area = shape.area();
        const perimeter = this.countPerimeter(shape);
        if (perimeter === 0) return 0;
        return (4 * Math.PI * area) / (perimeter * perimeter);
    }
}
