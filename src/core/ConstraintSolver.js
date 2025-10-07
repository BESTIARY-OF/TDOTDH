// Constraint solving system for TDOTDH room validation

class ConstraintSolver {
    constructor() {
        this.constraints = new Map();
        this.setupDefaultConstraints();
    }

    /**
     * Setup default constraint validation functions
     */
    setupDefaultConstraints() {
        this.constraints.set('area', this.validateArea.bind(this));
        this.constraints.set('contiguity', this.validateContiguity.bind(this));
        this.constraints.set('symmetry_x', this.validateSymmetryX.bind(this));
        this.constraints.set('symmetry_y', this.validateSymmetryY.bind(this));
        this.constraints.set('single_boundary', this.validateSingleBoundary.bind(this));
        this.constraints.set('convexity', this.validateConvexity.bind(this));
    }

    /**
     * Validate all constraints for a room configuration
     * @param {Set} roomSquares - Set of filled squares as "x,y" strings
     * @param {Object} constraints - Constraint configuration
     * @returns {Object} Validation result with details
     */
    validateRoom(roomSquares, constraints) {
        const results = {
            valid: true,
            violations: [],
            warnings: [],
            details: {}
        };

        // Check each constraint
        for (const [constraintName, constraintValue] of Object.entries(constraints)) {
            if (this.constraints.has(constraintName)) {
                const validator = this.constraints.get(constraintName);
                const result = validator(roomSquares, constraintValue);

                results.details[constraintName] = result;

                if (!result.valid) {
                    results.valid = false;
                    results.violations.push({
                        constraint: constraintName,
                        message: result.message,
                        severity: result.severity || 'error'
                    });
                }

                if (result.warnings) {
                    results.warnings.push(...result.warnings);
                }
            }
        }

        return results;
    }

    /**
     * Validate room area constraint
     * @param {Set} roomSquares - Room squares
     * @param {number} targetArea - Target area
     * @returns {Object} Validation result
     */
    validateArea(roomSquares, targetArea) {
        const currentArea = roomSquares.size;
        const valid = currentArea === targetArea;

        return {
            valid,
            currentArea,
            targetArea,
            message: valid ?
                `Area matches target: ${currentArea}` :
                `Area mismatch: ${currentArea}/${targetArea}`,
            severity: currentArea > targetArea ? 'error' : 'warning'
        };
    }

    /**
     * Validate contiguity constraint (all squares connected)
     * @param {Set} roomSquares - Room squares
     * @param {boolean} required - Whether contiguity is required
     * @returns {Object} Validation result
     */
    validateContiguity(roomSquares, required) {
        if (!required) {
            return { valid: true, message: 'Contiguity not required' };
        }

        const isContiguous = this.isContiguous(roomSquares);

        return {
            valid: isContiguous,
            message: isContiguous ?
                'Room is contiguous' :
                'Room squares are not all connected',
            components: this.findConnectedComponents(roomSquares)
        };
    }

    /**
     * Check if room squares form a single connected component
     * @param {Set} roomSquares - Room squares
     * @returns {boolean} True if contiguous
     */
    isContiguous(roomSquares) {
        if (roomSquares.size <= 1) return true;

        const components = this.findConnectedComponents(roomSquares);
        return components.length === 1;
    }

    /**
     * Find all connected components in the room
     * @param {Set} roomSquares - Room squares
     * @returns {Array} Array of connected components
     */
    findConnectedComponents(roomSquares) {
        const visited = new Set();
        const components = [];

        for (const square of roomSquares) {
            if (!visited.has(square)) {
                const component = this.exploreComponent(square, roomSquares, visited);
                components.push(component);
            }
        }

        return components;
    }

    /**
     * Explore a connected component using BFS
     * @param {string} startSquare - Starting square "x,y"
     * @param {Set} roomSquares - All room squares
     * @param {Set} visited - Visited squares
     * @returns {Array} Component squares
     */
    exploreComponent(startSquare, roomSquares, visited) {
        const component = [];
        const queue = [startSquare];
        visited.add(startSquare);

        while (queue.length > 0) {
            const current = queue.shift();
            component.push(current);

            const neighbors = this.getNeighbors(current);
            for (const neighbor of neighbors) {
                if (roomSquares.has(neighbor) && !visited.has(neighbor)) {
                    visited.add(neighbor);
                    queue.push(neighbor);
                }
            }
        }

        return component;
    }

    /**
     * Get adjacent neighbors of a square (4-connected)
     * @param {string} square - Square coordinate "x,y"
     * @returns {Array} Array of neighbor coordinates
     */
    getNeighbors(square) {
        const [x, y] = square.split(',').map(Number);
        return [
            `${x-1},${y}`, // left
            `${x+1},${y}`, // right
            `${x},${y-1}`, // up
            `${x},${y+1}`  // down
        ].filter(coord => {
            const [nx, ny] = coord.split(',').map(Number);
            return nx >= 0 && nx < 10 && ny >= 0 && ny < 10; // within grid bounds
        });
    }

    /**
     * Validate bilateral symmetry along X-axis
     * @param {Set} roomSquares - Room squares
     * @param {boolean} required - Whether symmetry is required
     * @returns {Object} Validation result
     */
    validateSymmetryX(roomSquares, required) {
        if (!required) {
            return { valid: true, message: 'X-axis symmetry not required' };
        }

        const isSymmetric = this.hasSymmetryX(roomSquares);

        return {
            valid: isSymmetric,
            message: isSymmetric ?
                'Room has bilateral symmetry along X-axis' :
                'Room lacks bilateral symmetry along X-axis'
        };
    }

    /**
     * Check bilateral symmetry along X-axis (vertical mirror)
     * @param {Set} roomSquares - Room squares
     * @returns {boolean} True if symmetric
     */
    hasSymmetryX(roomSquares) {
        const centerX = 4.5; // Middle of 10-wide grid (between columns 4 and 5)

        for (const square of roomSquares) {
            const [x, y] = square.split(',').map(Number);
            const mirroredX = Math.floor(2 * centerX - x);
            const mirroredSquare = `${mirroredX},${y}`;

            if (!roomSquares.has(mirroredSquare)) {
                return false;
            }
        }

        return true;
    }

    /**
     * Validate bilateral symmetry along Y-axis
     * @param {Set} roomSquares - Room squares
     * @param {boolean} required - Whether symmetry is required
     * @returns {Object} Validation result
     */
    validateSymmetryY(roomSquares, required) {
        if (!required) {
            return { valid: true, message: 'Y-axis symmetry not required' };
        }

        const isSymmetric = this.hasSymmetryY(roomSquares);

        return {
            valid: isSymmetric,
            message: isSymmetric ?
                'Room has bilateral symmetry along Y-axis' :
                'Room lacks bilateral symmetry along Y-axis'
        };
    }

    /**
     * Check bilateral symmetry along Y-axis (horizontal mirror)
     * @param {Set} roomSquares - Room squares
     * @returns {boolean} True if symmetric
     */
    hasSymmetryY(roomSquares) {
        const centerY = 4.5; // Middle of 10-high grid

        for (const square of roomSquares) {
            const [x, y] = square.split(',').map(Number);
            const mirroredY = Math.floor(2 * centerY - y);
            const mirroredSquare = `${x},${mirroredY}`;

            if (!roomSquares.has(mirroredSquare)) {
                return false;
            }
        }

        return true;
    }

    /**
     * Validate single boundary constraint (room touches grid edge only once)
     * @param {Set} roomSquares - Room squares
     * @param {boolean} required - Whether single boundary is required
     * @returns {Object} Validation result
     */
    validateSingleBoundary(roomSquares, required) {
        if (!required) {
            return { valid: true, message: 'Single boundary not required' };
        }

        const boundaryAnalysis = this.analyzeBoundary(roomSquares);
        const hasSingleBoundary = boundaryAnalysis.components === 1;

        return {
            valid: hasSingleBoundary,
            message: hasSingleBoundary ?
                'Room has single outer boundary' :
                `Room has ${boundaryAnalysis.components} boundary components`,
            boundaryLength: boundaryAnalysis.totalLength,
            components: boundaryAnalysis.components
        };
    }

    /**
     * Analyze the boundary structure of a room
     * @param {Set} roomSquares - Room squares
     * @returns {Object} Boundary analysis
     */
    analyzeBoundary(roomSquares) {
        const boundarySquares = new Set();

        // Find squares that have at least one empty neighbor
        for (const square of roomSquares) {
            const neighbors = this.getNeighbors(square);
            const hasEmptyNeighbor = neighbors.some(neighbor => !roomSquares.has(neighbor));

            if (hasEmptyNeighbor) {
                boundarySquares.add(square);
            }
        }

        // Count connected components of boundary squares
        const boundaryComponents = this.findConnectedComponents(boundarySquares);

        return {
            boundarySquares: Array.from(boundarySquares),
            components: boundaryComponents.length,
            totalLength: boundarySquares.size,
            componentSizes: boundaryComponents.map(comp => comp.length)
        };
    }

    /**
     * Validate convexity constraint
     * @param {Set} roomSquares - Room squares
     * @param {boolean} required - Whether convexity is required
     * @returns {Object} Validation result
     */
    validateConvexity(roomSquares, required) {
        if (!required) {
            return { valid: true, message: 'Convexity not required' };
        }

        const isConvex = this.isConvex(roomSquares);

        return {
            valid: isConvex,
            message: isConvex ?
                'Room shape is convex' :
                'Room shape is not convex'
        };
    }

    /**
     * Check if room shape is convex (simplified grid-based check)
     * @param {Set} roomSquares - Room squares
     * @returns {boolean} True if approximately convex
     */
    isConvex(roomSquares) {
        // Simplified convexity check for grid shapes
        // A shape is convex if its bounding rectangle minus the shape has no holes

        const coords = Array.from(roomSquares).map(square => {
            const [x, y] = square.split(',').map(Number);
            return [x, y];
        });

        const minX = Math.min(...coords.map(([x, y]) => x));
        const maxX = Math.max(...coords.map(([x, y]) => x));
        const minY = Math.min(...coords.map(([x, y]) => y));
        const maxY = Math.max(...coords.map(([x, y]) => y));

        const boundingArea = (maxX - minX + 1) * (maxY - minY + 1);
        const roomArea = roomSquares.size;

        // For a convex shape on a grid, the ratio should be relatively high
        const convexityRatio = roomArea / boundingArea;

        // Threshold for considering a shape "convex enough"
        return convexityRatio >= 0.6;
    }

    /**
     * Generate suggestions for fixing constraint violations
     * @param {Object} validationResult - Result from validateRoom
     * @param {Set} roomSquares - Current room squares
     * @returns {Array} Array of suggestions
     */
    generateSuggestions(validationResult, roomSquares) {
        const suggestions = [];

        for (const violation of validationResult.violations) {
            switch (violation.constraint) {
                case 'area':
                    const detail = validationResult.details.area;
                    if (detail.currentArea < detail.targetArea) {
                        suggestions.push({
                            type: 'add_squares',
                            message: `Add ${detail.targetArea - detail.currentArea} more squares`,
                            squares: this.suggestSquaresToAdd(roomSquares, detail.targetArea - detail.currentArea)
                        });
                    } else {
                        suggestions.push({
                            type: 'remove_squares',
                            message: `Remove ${detail.currentArea - detail.targetArea} squares`,
                            squares: this.suggestSquaresToRemove(roomSquares, detail.currentArea - detail.targetArea)
                        });
                    }
                    break;

                case 'contiguity':
                    suggestions.push({
                        type: 'connect_components',
                        message: 'Add squares to connect disconnected components',
                        squares: this.suggestConnectingSquares(roomSquares)
                    });
                    break;

                case 'symmetry_x':
                    suggestions.push({
                        type: 'enforce_symmetry_x',
                        message: 'Add/remove squares to achieve bilateral symmetry',
                        squares: this.suggestSymmetryFix(roomSquares, 'x')
                    });
                    break;
            }
        }

        return suggestions;
    }

    /**
     * Suggest squares to add for completing room area
     * @param {Set} roomSquares - Current room squares
     * @param {number} count - Number of squares to add
     * @returns {Array} Suggested square coordinates
     */
    suggestSquaresToAdd(roomSquares, count) {
        const candidates = [];

        // Find empty squares adjacent to current room
        for (const square of roomSquares) {
            const neighbors = this.getNeighbors(square);
            for (const neighbor of neighbors) {
                if (!roomSquares.has(neighbor) && !candidates.includes(neighbor)) {
                    candidates.push(neighbor);
                }
            }
        }

        return candidates.slice(0, count);
    }

    /**
     * Suggest squares to remove while maintaining contiguity
     * @param {Set} roomSquares - Current room squares
     * @param {number} count - Number of squares to remove
     * @returns {Array} Suggested square coordinates to remove
     */
    suggestSquaresToRemove(roomSquares, count) {
        const candidates = [];

        for (const square of roomSquares) {
            const testRoom = new Set(roomSquares);
            testRoom.delete(square);

            if (this.isContiguous(testRoom)) {
                candidates.push(square);
            }
        }

        return candidates.slice(0, count);
    }

    /**
     * Suggest squares to connect disconnected components
     * @param {Set} roomSquares - Current room squares
     * @returns {Array} Suggested connecting squares
     */
    suggestConnectingSquares(roomSquares) {
        const components = this.findConnectedComponents(roomSquares);
        if (components.length <= 1) return [];

        const suggestions = [];

        // Find squares that could connect components
        for (let i = 0; i < components.length - 1; i++) {
            for (let j = i + 1; j < components.length; j++) {
                const connection = this.findShortestConnection(components[i], components[j]);
                suggestions.push(...connection);
            }
        }

        return suggestions;
    }

    /**
     * Find shortest path to connect two components
     * @param {Array} component1 - First component squares
     * @param {Array} component2 - Second component squares
     * @returns {Array} Connecting squares
     */
    findShortestConnection(component1, component2) {
        // Simplified: find closest squares between components
        let minDistance = Infinity;
        let bestConnection = [];

        for (const square1 of component1) {
            for (const square2 of component2) {
                const [x1, y1] = square1.split(',').map(Number);
                const [x2, y2] = square2.split(',').map(Number);
                const distance = Math.abs(x1 - x2) + Math.abs(y1 - y2);

                if (distance < minDistance) {
                    minDistance = distance;
                    // For now, just suggest the midpoint
                    const midX = Math.floor((x1 + x2) / 2);
                    const midY = Math.floor((y1 + y2) / 2);
                    bestConnection = [`${midX},${midY}`];
                }
            }
        }

        return bestConnection;
    }

    /**
     * Suggest squares to fix symmetry violations
     * @param {Set} roomSquares - Current room squares
     * @param {string} axis - Symmetry axis ('x' or 'y')
     * @returns {Array} Suggested squares
     */
    suggestSymmetryFix(roomSquares, axis) {
        const suggestions = [];
        const centerX = 4.5;
        const centerY = 4.5;

        for (const square of roomSquares) {
            const [x, y] = square.split(',').map(Number);

            if (axis === 'x') {
                const mirroredX = Math.floor(2 * centerX - x);
                const mirroredSquare = `${mirroredX},${y}`;
                if (!roomSquares.has(mirroredSquare)) {
                    suggestions.push(mirroredSquare);
                }
            } else if (axis === 'y') {
                const mirroredY = Math.floor(2 * centerY - y);
                const mirroredSquare = `${x},${mirroredY}`;
                if (!roomSquares.has(mirroredSquare)) {
                    suggestions.push(mirroredSquare);
                }
            }
        }

        return suggestions;
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ConstraintSolver;
}
