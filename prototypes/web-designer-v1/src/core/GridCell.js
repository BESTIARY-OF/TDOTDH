/**
 * TDOTDH GridCell
 * 
 * Represents a single square cell on the graph paper grid.
 */

class GridCell {
    constructor(x, y) {
        this.x = x;
        this.y = y;
    }

    /**
     * Get unique key for this cell
     */
    key() {
        return `${this.x},${this.y}`;
    }

    /**
     * Get adjacent cells (4-connectivity: up, down, left, right)
     */
    getAdjacent() {
        return [
            new GridCell(this.x + 1, this.y),
            new GridCell(this.x - 1, this.y),
            new GridCell(this.x, this.y + 1),
            new GridCell(this.x, this.y - 1)
        ];
    }

    /**
     * Check if two cells are equal
     */
    equals(other) {
        return this.x === other.x && this.y === other.y;
    }

    /**
     * Check if this cell is adjacent to another
     */
    isAdjacentTo(other) {
        const dx = Math.abs(this.x - other.x);
        const dy = Math.abs(this.y - other.y);
        return (dx === 1 && dy === 0) || (dx === 0 && dy === 1);
    }

    /**
     * Clone this cell
     */
    clone() {
        return new GridCell(this.x, this.y);
    }
}
