/**
 * TDOTDH Canvas Renderer
 * 
 * Separated rendering logic. Uses CONFIG for all visual constants.
 */

class BrowserRenderer {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.cellSize = 40;
        this.gridPadding = 50;
    }

    /**
     * Clear canvas
     */
    clear() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }

    /**
     * Draw centered shape with mobs
     */
    renderShapeWithMobs(shape, placements = []) {
        this.clear();
        
        if (!shape) {
            this._renderEmptyState();
            return;
        }

        const bounds = shape.getBounds();
        const shapeWidth = (bounds.maxX - bounds.minX + 1) * this.cellSize;
        const shapeHeight = (bounds.maxY - bounds.minY + 1) * this.cellSize;
        
        const offsetX = (this.canvas.width - shapeWidth) / 2 - (bounds.minX * this.cellSize);
        const offsetY = (this.canvas.height - shapeHeight) / 2 - (bounds.minY * this.cellSize);

        this._drawGrid(bounds, offsetX, offsetY);
        this._drawShape(shape, offsetX, offsetY);
        this._drawMobs(placements, offsetX, offsetY);
    }

    /**
     * Draw grid background
     */
    _drawGrid(bounds, offsetX, offsetY) {
        const colors = CONFIG.getUI().colors;
        this.ctx.strokeStyle = colors.grid;
        this.ctx.lineWidth = 1;

        for (let y = bounds.minY; y <= bounds.maxY + 1; y++) {
            const yPos = y * this.cellSize + offsetY;
            this.ctx.beginPath();
            this.ctx.moveTo(bounds.minX * this.cellSize + offsetX, yPos);
            this.ctx.lineTo((bounds.maxX + 1) * this.cellSize + offsetX, yPos);
            this.ctx.stroke();
        }

        for (let x = bounds.minX; x <= bounds.maxX + 1; x++) {
            const xPos = x * this.cellSize + offsetX;
            this.ctx.beginPath();
            this.ctx.moveTo(xPos, bounds.minY * this.cellSize + offsetY);
            this.ctx.lineTo(xPos, (bounds.maxY + 1) * this.cellSize + offsetY);
            this.ctx.stroke();
        }
    }

    /**
     * Draw shape cells
     */
    _drawShape(shape, offsetX, offsetY) {
        const colors = CONFIG.getUI().colors;
        
        for (const cell of shape.getCells()) {
            const x = cell.x * this.cellSize + offsetX;
            const y = cell.y * this.cellSize + offsetY;

            this.ctx.fillStyle = colors.shape;
            this.ctx.fillRect(x, y, this.cellSize, this.cellSize);

            this.ctx.strokeStyle = '#1976d2';
            this.ctx.lineWidth = 2;
            this.ctx.strokeRect(x, y, this.cellSize, this.cellSize);
        }
    }

    /**
     * Draw mob placements
     */
    _drawMobs(placements, offsetX, offsetY) {
        const colors = CONFIG.getUI().colors;
        
        for (const placement of placements) {
            const x = placement.cell.x * this.cellSize + offsetX;
            const y = placement.cell.y * this.cellSize + offsetY;

            if (placement.isSquare()) {
                this.ctx.fillStyle = colors.yang;
                this.ctx.fillRect(x + 4, y + 4, this.cellSize - 8, this.cellSize - 8);
            } else if (placement.isTriangle()) {
                this.ctx.fillStyle = colors.yin;
                this._drawTriangle(x, y, placement.orientation);
            }
        }
    }

    /**
     * Draw triangle with orientation
     */
    _drawTriangle(x, y, orientation) {
        const half = this.cellSize / 2;
        const inset = 4;
        
        this.ctx.beginPath();
        switch(orientation) {
            case 0: // NE
                this.ctx.moveTo(x + inset, y + inset);
                this.ctx.lineTo(x + this.cellSize - inset, y + inset);
                this.ctx.lineTo(x + this.cellSize - inset, y + this.cellSize - inset);
                break;
            case 1: // SE
                this.ctx.moveTo(x + this.cellSize - inset, y + inset);
                this.ctx.lineTo(x + this.cellSize - inset, y + this.cellSize - inset);
                this.ctx.lineTo(x + inset, y + this.cellSize - inset);
                break;
            case 2: // SW
                this.ctx.moveTo(x + this.cellSize - inset, y + this.cellSize - inset);
                this.ctx.lineTo(x + inset, y + this.cellSize - inset);
                this.ctx.lineTo(x + inset, y + inset);
                break;
            case 3: // NW
                this.ctx.moveTo(x + inset, y + this.cellSize - inset);
                this.ctx.lineTo(x + inset, y + inset);
                this.ctx.lineTo(x + this.cellSize - inset, y + inset);
                break;
        }
        this.ctx.closePath();
        this.ctx.fill();
    }

    /**
     * Render empty state message
     */
    _renderEmptyState() {
        this.ctx.fillStyle = '#666';
        this.ctx.font = '16px sans-serif';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('No shape loaded', this.canvas.width / 2, this.canvas.height / 2);
    }
}
