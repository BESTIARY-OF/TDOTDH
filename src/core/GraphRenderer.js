// Graph paper rendering system for TDOTDH

class GraphRenderer {
    constructor(canvas, gridSize = 10, cellSize = 40) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.gridSize = gridSize;
        this.cellSize = cellSize;

        // Set canvas size
        this.canvas.width = gridSize * cellSize;
        this.canvas.height = gridSize * cellSize;

        // Style configuration
        this.styles = {
            grid: {
                strokeStyle: '#ddd',
                lineWidth: 1
            },
            majorGrid: {
                strokeStyle: '#999',
                lineWidth: 2
            },
            filledSquare: {
                fillStyle: '#4CAF50',
                strokeStyle: '#2E7D32',
                lineWidth: 2
            },
            invalidSquare: {
                fillStyle: '#f44336',
                strokeStyle: '#c62828',
                lineWidth: 2
            },
            hover: {
                fillStyle: 'rgba(76, 175, 80, 0.3)',
                strokeStyle: '#4CAF50',
                lineWidth: 2
            }
        };
    }

    /**
     * Draw the complete grid system
     */
    drawGrid() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw minor grid lines
        this.ctx.strokeStyle = this.styles.grid.strokeStyle;
        this.ctx.lineWidth = this.styles.grid.lineWidth;

        // Vertical lines
        for (let x = 0; x <= this.gridSize; x++) {
            const xPos = x * this.cellSize;
            this.ctx.beginPath();
            this.ctx.moveTo(xPos, 0);
            this.ctx.lineTo(xPos, this.canvas.height);
            this.ctx.stroke();
        }

        // Horizontal lines
        for (let y = 0; y <= this.gridSize; y++) {
            const yPos = y * this.cellSize;
            this.ctx.beginPath();
            this.ctx.moveTo(0, yPos);
            this.ctx.lineTo(this.canvas.width, yPos);
            this.ctx.stroke();
        }

        // Draw major grid lines (every 5 squares)
        this.ctx.strokeStyle = this.styles.majorGrid.strokeStyle;
        this.ctx.lineWidth = this.styles.majorGrid.lineWidth;

        for (let x = 0; x <= this.gridSize; x += 5) {
            const xPos = x * this.cellSize;
            this.ctx.beginPath();
            this.ctx.moveTo(xPos, 0);
            this.ctx.lineTo(xPos, this.canvas.height);
            this.ctx.stroke();
        }

        for (let y = 0; y <= this.gridSize; y += 5) {
            const yPos = y * this.cellSize;
            this.ctx.beginPath();
            this.ctx.moveTo(0, yPos);
            this.ctx.lineTo(this.canvas.width, yPos);
            this.ctx.stroke();
        }

        // Add coordinate labels
        this.drawCoordinateLabels();
    }

    /**
     * Draw coordinate labels on the grid
     */
    drawCoordinateLabels() {
        this.ctx.fillStyle = '#666';
        this.ctx.font = '12px monospace';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';

        // X-axis labels (top)
        for (let x = 0; x < this.gridSize; x++) {
            const xPos = x * this.cellSize + this.cellSize / 2;
            this.ctx.fillText(x.toString(), xPos, -8);
        }

        // Y-axis labels (left)
        this.ctx.textAlign = 'right';
        for (let y = 0; y < this.gridSize; y++) {
            const yPos = y * this.cellSize + this.cellSize / 2;
            this.ctx.fillText(y.toString(), -8, yPos);
        }
    }

    /**
     * Fill a square at grid coordinates
     * @param {number} gridX - Grid X coordinate (0-9)
     * @param {number} gridY - Grid Y coordinate (0-9)
     * @param {string} fillColor - Fill color (optional)
     * @param {string} strokeColor - Stroke color (optional)
     */
    fillSquare(gridX, gridY, fillColor = null, strokeColor = null) {
        if (gridX < 0 || gridX >= this.gridSize || gridY < 0 || gridY >= this.gridSize) {
            return; // Out of bounds
        }

        const x = gridX * this.cellSize;
        const y = gridY * this.cellSize;

        // Fill the square
        this.ctx.fillStyle = fillColor || this.styles.filledSquare.fillStyle;
        this.ctx.fillRect(x + 1, y + 1, this.cellSize - 2, this.cellSize - 2);

        // Stroke the square
        this.ctx.strokeStyle = strokeColor || this.styles.filledSquare.strokeStyle;
        this.ctx.lineWidth = this.styles.filledSquare.lineWidth;
        this.ctx.strokeRect(x + 1, y + 1, this.cellSize - 2, this.cellSize - 2);
    }

    /**
     * Fill multiple squares with validation coloring
     * @param {Set} squares - Set of square coordinates as "x,y" strings
     * @param {boolean} isValid - Whether the configuration is valid
     */
    fillSquares(squares, isValid = true) {
        const style = isValid ? this.styles.filledSquare : this.styles.invalidSquare;

        squares.forEach(squareKey => {
            const [x, y] = squareKey.split(',').map(Number);
            this.fillSquare(x, y, style.fillStyle, style.strokeStyle);
        });
    }

    /**
     * Highlight a square on hover
     * @param {number} gridX - Grid X coordinate
     * @param {number} gridY - Grid Y coordinate
     */
    highlightSquare(gridX, gridY) {
        if (gridX < 0 || gridX >= this.gridSize || gridY < 0 || gridY >= this.gridSize) {
            return;
        }

        const x = gridX * this.cellSize;
        const y = gridY * this.cellSize;

        this.ctx.fillStyle = this.styles.hover.fillStyle;
        this.ctx.fillRect(x + 1, y + 1, this.cellSize - 2, this.cellSize - 2);

        this.ctx.strokeStyle = this.styles.hover.strokeStyle;
        this.ctx.lineWidth = this.styles.hover.lineWidth;
        this.ctx.strokeRect(x + 1, y + 1, this.cellSize - 2, this.cellSize - 2);
    }

    /**
     * Draw room template outlines
     * @param {Array} templates - Array of room template configurations
     */
    drawTemplateOverlay(templates) {
        this.ctx.save();
        this.ctx.globalAlpha = 0.3;

        const colors = ['#2196F3', '#FF9800', '#9C27B0', '#00BCD4'];

        templates.forEach((template, index) => {
            const color = colors[index % colors.length];
            template.squares.forEach(squareKey => {
                const [x, y] = squareKey.split(',').map(Number);
                this.fillSquare(x, y, color, color);
            });
        });

        this.ctx.restore();
    }

    /**
     * Draw symmetry guides
     * @param {string} symmetryType - Type of symmetry ('x', 'y', 'both', 'rotational')
     */
    drawSymmetryGuides(symmetryType) {
        this.ctx.save();
        this.ctx.strokeStyle = '#FF5722';
        this.ctx.lineWidth = 2;
        this.ctx.setLineDash([5, 5]);

        const centerX = this.canvas.width / 2;
        const centerY = this.canvas.height / 2;

        if (symmetryType === 'x' || symmetryType === 'both') {
            // Vertical axis
            this.ctx.beginPath();
            this.ctx.moveTo(centerX, 0);
            this.ctx.lineTo(centerX, this.canvas.height);
            this.ctx.stroke();
        }

        if (symmetryType === 'y' || symmetryType === 'both') {
            // Horizontal axis
            this.ctx.beginPath();
            this.ctx.moveTo(0, centerY);
            this.ctx.lineTo(this.canvas.width, centerY);
            this.ctx.stroke();
        }

        if (symmetryType === 'rotational') {
            // Diagonal axes
            this.ctx.beginPath();
            this.ctx.moveTo(0, 0);
            this.ctx.lineTo(this.canvas.width, this.canvas.height);
            this.ctx.stroke();

            this.ctx.beginPath();
            this.ctx.moveTo(this.canvas.width, 0);
            this.ctx.lineTo(0, this.canvas.height);
            this.ctx.stroke();
        }

        this.ctx.restore();
    }

    /**
     * Convert pixel coordinates to grid coordinates
     * @param {number} pixelX - Pixel X coordinate
     * @param {number} pixelY - Pixel Y coordinate
     * @returns {Object} Grid coordinates {x, y}
     */
    pixelToGrid(pixelX, pixelY) {
        return {
            x: Math.floor(pixelX / this.cellSize),
            y: Math.floor(pixelY / this.cellSize)
        };
    }

    /**
     * Convert grid coordinates to pixel coordinates
     * @param {number} gridX - Grid X coordinate
     * @param {number} gridY - Grid Y coordinate
     * @returns {Object} Pixel coordinates {x, y}
     */
    gridToPixel(gridX, gridY) {
        return {
            x: gridX * this.cellSize,
            y: gridY * this.cellSize
        };
    }

    /**
     * Get the center pixel coordinates of a grid square
     * @param {number} gridX - Grid X coordinate
     * @param {number} gridY - Grid Y coordinate
     * @returns {Object} Center pixel coordinates {x, y}
     */
    getSquareCenter(gridX, gridY) {
        return {
            x: gridX * this.cellSize + this.cellSize / 2,
            y: gridY * this.cellSize + this.cellSize / 2
        };
    }

    /**
     * Draw text annotation on a square
     * @param {number} gridX - Grid X coordinate
     * @param {number} gridY - Grid Y coordinate
     * @param {string} text - Text to display
     * @param {string} color - Text color
     */
    annotateSquare(gridX, gridY, text, color = '#000') {
        const center = this.getSquareCenter(gridX, gridY);

        this.ctx.save();
        this.ctx.fillStyle = color;
        this.ctx.font = 'bold 14px monospace';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText(text, center.x, center.y);
        this.ctx.restore();
    }

    /**
     * Export current canvas as image
     * @param {string} format - Image format ('png', 'jpeg')
     * @returns {string} Data URL of the image
     */
    exportImage(format = 'png') {
        return this.canvas.toDataURL(`image/${format}`);
    }

    /**
     * Clear the entire canvas
     */
    clear() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }

    /**
     * Resize the canvas and grid
     * @param {number} newGridSize - New grid size
     * @param {number} newCellSize - New cell size
     */
    resize(newGridSize, newCellSize) {
        this.gridSize = newGridSize;
        this.cellSize = newCellSize;
        this.canvas.width = newGridSize * newCellSize;
        this.canvas.height = newGridSize * newCellSize;
        this.drawGrid();
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = GraphRenderer;
}
