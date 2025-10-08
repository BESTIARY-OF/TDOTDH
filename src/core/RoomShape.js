/**
 * TDOTDH RoomShape
 * 
 * Represents a room as a set of contiguous grid cells.
 */

class RoomShape {
    constructor(cells = []) {
        this.cells = new Set(cells.map(c => c.key()));
        this._cellObjects = cells;
    }

    /**
     * Add a cell to this shape
     */
    addCell(cell) {
        this.cells.add(cell.key());
        this._cellObjects.push(cell);
    }

    /**
     * Get area (number of cells)
     */
    area() {
        return this.cells.size;
    }

    /**
     * Check if shape is contiguous (all cells connected)
     */
    isContiguous() {
        if (this.cells.size === 0) return true;
        if (this.cells.size === 1) return true;

        // Flood fill from first cell
        const visited = new Set();
        const queue = [this._cellObjects[0]];
        visited.add(this._cellObjects[0].key());

        while (queue.length > 0) {
            const current = queue.shift();
            const adjacent = current.getAdjacent();

            for (const adj of adjacent) {
                const key = adj.key();
                if (this.cells.has(key) && !visited.has(key)) {
                    visited.add(key);
                    queue.push(adj);
                }
            }
        }

        return visited.size === this.cells.size;
    }

    /**
     * Get bounding box for this shape
     */
    getBounds() {
        if (this._cellObjects.length === 0) {
            return { minX: 0, maxX: 0, minY: 0, maxY: 0 };
        }

        let minX = Infinity, maxX = -Infinity;
        let minY = Infinity, maxY = -Infinity;

        for (const cell of this._cellObjects) {
            minX = Math.min(minX, cell.x);
            maxX = Math.max(maxX, cell.x);
            minY = Math.min(minY, cell.y);
            maxY = Math.max(maxY, cell.y);
        }

        return { minX, maxX, minY, maxY };
    }

    /**
     * Get cells as array
     */
    getCells() {
        return this._cellObjects;
    }

    /**
     * Clone this shape
     */
    clone() {
        return new RoomShape(this._cellObjects.map(c => c.clone()));
    }
}
