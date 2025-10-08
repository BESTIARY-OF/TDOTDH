/**
 * TDOTDH Shape Transformations
 * 
 * Handles rotations, reflections, and canonical forms for deduplication.
 */

class ShapeTransforms {
    /**
     * Get canonical form of shape (normalized, rotation/reflection invariant)
     */
    getCanonicalForm(shape) {
        const cells = shape.getCells();
        const allForms = this._getAllTransforms(cells);
        
        // Convert each to string and return lexicographically smallest
        const strings = allForms.map(form => this._cellsToString(form));
        strings.sort();
        return strings[0];
    }

    /**
     * Generate all 8 transformations (4 rotations + 4 reflections)
     */
    _getAllTransforms(cells) {
        const results = [];

        // Identity
        results.push(this._normalize(cells));

        // 90° rotation
        results.push(this._normalize(cells.map(c => new GridCell(-c.y, c.x))));

        // 180° rotation
        results.push(this._normalize(cells.map(c => new GridCell(-c.x, -c.y))));

        // 270° rotation
        results.push(this._normalize(cells.map(c => new GridCell(c.y, -c.x))));

        // Horizontal reflection
        results.push(this._normalize(cells.map(c => new GridCell(-c.x, c.y))));

        // Vertical reflection
        results.push(this._normalize(cells.map(c => new GridCell(c.x, -c.y))));

        // Diagonal reflections
        results.push(this._normalize(cells.map(c => new GridCell(c.y, c.x))));
        results.push(this._normalize(cells.map(c => new GridCell(-c.y, -c.x))));

        return results;
    }

    /**
     * Normalize cells to have min x=0, min y=0
     */
    _normalize(cells) {
        if (cells.length === 0) return cells;

        const minX = Math.min(...cells.map(c => c.x));
        const minY = Math.min(...cells.map(c => c.y));

        return cells.map(c => new GridCell(c.x - minX, c.y - minY));
    }

    /**
     * Convert cells to string for comparison
     */
    _cellsToString(cells) {
        const sorted = cells.slice().sort((a, b) => {
            if (a.y !== b.y) return a.y - b.y;
            return a.x - b.x;
        });

        return sorted.map(c => `${c.x},${c.y}`).join(';');
    }
}
