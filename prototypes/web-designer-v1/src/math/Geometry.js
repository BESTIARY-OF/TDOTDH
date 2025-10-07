// Geometry utilities for TDOTDH room analysis

class Geometry {
    /**
     * Calculate the distance between two points
     * @param {Object} point1 - First point {x, y}
     * @param {Object} point2 - Second point {x, y}
     * @returns {number} Distance between points
     */
    static distance(point1, point2) {
        const dx = point2.x - point1.x;
        const dy = point2.y - point1.y;
        return Math.sqrt(dx * dx + dy * dy);
    }

    /**
     * Calculate Manhattan distance between two points
     * @param {Object} point1 - First point {x, y}
     * @param {Object} point2 - Second point {x, y}
     * @returns {number} Manhattan distance
     */
    static manhattanDistance(point1, point2) {
        return Math.abs(point2.x - point1.x) + Math.abs(point2.y - point1.y);
    }

    /**
     * Check if a point is within a bounding box
     * @param {Object} point - Point to check {x, y}
     * @param {Object} bbox - Bounding box {minX, maxX, minY, maxY}
     * @returns {boolean} True if point is within bounds
     */
    static isPointInBounds(point, bbox) {
        return point.x >= bbox.minX && point.x <= bbox.maxX &&
               point.y >= bbox.minY && point.y <= bbox.maxY;
    }

    /**
     * Calculate bounding box for a set of points
     * @param {Array} points - Array of {x, y} points
     * @returns {Object} Bounding box {minX, maxX, minY, maxY, width, height}
     */
    static getBoundingBox(points) {
        if (points.length === 0) {
            return { minX: 0, maxX: 0, minY: 0, maxY: 0, width: 0, height: 0 };
        }

        const xs = points.map(p => p.x);
        const ys = points.map(p => p.y);

        const minX = Math.min(...xs);
        const maxX = Math.max(...xs);
        const minY = Math.min(...ys);
        const maxY = Math.max(...ys);

        return {
            minX, maxX, minY, maxY,
            width: maxX - minX + 1,
            height: maxY - minY + 1
        };
    }

    /**
     * Check if two bounding boxes overlap
     * @param {Object} bbox1 - First bounding box
     * @param {Object} bbox2 - Second bounding box
     * @returns {boolean} True if boxes overlap
     */
    static boundingBoxesOverlap(bbox1, bbox2) {
        return !(bbox1.maxX < bbox2.minX || bbox2.maxX < bbox1.minX ||
                bbox1.maxY < bbox2.minY || bbox2.maxY < bbox1.minY);
    }

    /**
     * Convert square coordinate string to point object
     * @param {string} square - Square coordinate "x,y"
     * @returns {Object} Point object {x, y}
     */
    static squareToPoint(square) {
        const [x, y] = square.split(',').map(Number);
        return { x, y };
    }

    /**
     * Convert point object to square coordinate string
     * @param {Object} point - Point object {x, y}
     * @returns {string} Square coordinate "x,y"
     */
    static pointToSquare(point) {
        return `${point.x},${point.y}`;
    }

    /**
     * Get all points within a rectangular area
     * @param {Object} topLeft - Top-left corner {x, y}
     * @param {Object} bottomRight - Bottom-right corner {x, y}
     * @returns {Array} Array of points within rectangle
     */
    static getPointsInRectangle(topLeft, bottomRight) {
        const points = [];

        for (let x = topLeft.x; x <= bottomRight.x; x++) {
            for (let y = topLeft.y; y <= bottomRight.y; y++) {
                points.push({ x, y });
            }
        }

        return points;
    }

    /**
     * Calculate area of a polygon using shoelace formula
     * @param {Array} vertices - Array of vertices {x, y}
     * @returns {number} Area of polygon
     */
    static polygonArea(vertices) {
        if (vertices.length < 3) return 0;

        let area = 0;
        const n = vertices.length;

        for (let i = 0; i < n; i++) {
            const j = (i + 1) % n;
            area += vertices[i].x * vertices[j].y;
            area -= vertices[j].x * vertices[i].y;
        }

        return Math.abs(area) / 2;
    }

    /**
     * Find the convex hull of a set of points using Graham scan
     * @param {Array} points - Array of points {x, y}
     * @returns {Array} Convex hull vertices
     */
    static convexHull(points) {
        if (points.length < 3) return points;

        // Find the bottom-most point (or left-most in case of tie)
        let start = points[0];
        for (let i = 1; i < points.length; i++) {
            if (points[i].y < start.y ||
                (points[i].y === start.y && points[i].x < start.x)) {
                start = points[i];
            }
        }

        // Sort points by polar angle with respect to start point
        const sorted = points.filter(p => p !== start).sort((a, b) => {
            const angleA = Math.atan2(a.y - start.y, a.x - start.x);
            const angleB = Math.atan2(b.y - start.y, b.x - start.x);
            return angleA - angleB;
        });

        const hull = [start];

        for (const point of sorted) {
            // Remove points that would create a right turn
            while (hull.length > 1) {
                const orientation = this.getOrientation(
                    hull[hull.length - 2],
                    hull[hull.length - 1],
                    point
                );
                if (orientation !== 'clockwise') break;
                hull.pop();
            }
            hull.push(point);
        }

        return hull;
    }

    /**
     * Get orientation of ordered triplet of points
     * @param {Object} p - First point
     * @param {Object} q - Second point
     * @param {Object} r - Third point
     * @returns {string} 'clockwise', 'counterclockwise', or 'collinear'
     */
    static getOrientation(p, q, r) {
        const val = (q.y - p.y) * (r.x - q.x) - (q.x - p.x) * (r.y - q.y);

        if (val === 0) return 'collinear';
        return val > 0 ? 'clockwise' : 'counterclockwise';
    }

    /**
     * Check if a polygon is convex
     * @param {Array} vertices - Array of vertices in order
     * @returns {boolean} True if polygon is convex
     */
    static isConvex(vertices) {
        if (vertices.length < 3) return false;

        let sign = null;
        const n = vertices.length;

        for (let i = 0; i < n; i++) {
            const p1 = vertices[i];
            const p2 = vertices[(i + 1) % n];
            const p3 = vertices[(i + 2) % n];

            const cross = (p2.x - p1.x) * (p3.y - p2.y) - (p2.y - p1.y) * (p3.x - p2.x);

            if (cross !== 0) {
                if (sign === null) {
                    sign = cross > 0;
                } else if ((cross > 0) !== sign) {
                    return false;
                }
            }
        }

        return true;
    }

    /**
     * Find shortest path between two points on grid (avoiding obstacles)
     * @param {Object} start - Start point {x, y}
     * @param {Object} end - End point {x, y}
     * @param {Set} obstacles - Set of obstacle squares
     * @param {Object} bounds - Grid bounds {width, height}
     * @returns {Array} Path as array of points, or empty if no path
     */
    static findPath(start, end, obstacles = new Set(), bounds = {width: 10, height: 10}) {
        // Simple A* pathfinding implementation
        const openSet = new Set([this.pointToSquare(start)]);
        const cameFrom = new Map();
        const gScore = new Map();
        const fScore = new Map();

        const startKey = this.pointToSquare(start);
        const endKey = this.pointToSquare(end);

        gScore.set(startKey, 0);
        fScore.set(startKey, this.manhattanDistance(start, end));

        while (openSet.size > 0) {
            // Get point with lowest fScore
            let current = null;
            let lowestF = Infinity;

            for (const point of openSet) {
                const f = fScore.get(point) || Infinity;
                if (f < lowestF) {
                    lowestF = f;
                    current = point;
                }
            }

            if (current === endKey) {
                // Reconstruct path
                const path = [];
                let curr = current;

                while (curr) {
                    path.unshift(this.squareToPoint(curr));
                    curr = cameFrom.get(curr);
                }

                return path;
            }

            openSet.delete(current);
            const currentPoint = this.squareToPoint(current);

            // Check neighbors
            const neighbors = [
                { x: currentPoint.x - 1, y: currentPoint.y },
                { x: currentPoint.x + 1, y: currentPoint.y },
                { x: currentPoint.x, y: currentPoint.y - 1 },
                { x: currentPoint.x, y: currentPoint.y + 1 }
            ];

            for (const neighbor of neighbors) {
                // Check bounds
                if (neighbor.x < 0 || neighbor.x >= bounds.width ||
                    neighbor.y < 0 || neighbor.y >= bounds.height) {
                    continue;
                }

                const neighborKey = this.pointToSquare(neighbor);

                // Check obstacles
                if (obstacles.has(neighborKey)) {
                    continue;
                }

                const tentativeG = (gScore.get(current) || Infinity) + 1;

                if (tentativeG < (gScore.get(neighborKey) || Infinity)) {
                    cameFrom.set(neighborKey, current);
                    gScore.set(neighborKey, tentativeG);
                    fScore.set(neighborKey, tentativeG + this.manhattanDistance(neighbor, end));

                    openSet.add(neighborKey);
                }
            }
        }

        return []; // No path found
    }

    /**
     * Generate points for common geometric shapes
     * @param {string} shape - Shape type ('line', 'rectangle', 'circle', 'cross', 'h')
     * @param {Object} params - Shape parameters
     * @returns {Array} Array of points forming the shape
     */
    static generateShape(shape, params) {
        switch (shape) {
            case 'line':
                return this.generateLine(params.start, params.end);
            case 'rectangle':
                return this.generateRectangle(params.topLeft, params.width, params.height);
            case 'circle':
                return this.generateCircle(params.center, params.radius);
            case 'cross':
                return this.generateCross(params.center, params.armLength);
            case 'h':
                return this.generateHShape(params.center, params.width, params.height);
            default:
                return [];
        }
    }

    /**
     * Generate points for a line between two points
     * @param {Object} start - Start point {x, y}
     * @param {Object} end - End point {x, y}
     * @returns {Array} Points along the line
     */
    static generateLine(start, end) {
        const points = [];
        const dx = Math.abs(end.x - start.x);
        const dy = Math.abs(end.y - start.y);
        const sx = start.x < end.x ? 1 : -1;
        const sy = start.y < end.y ? 1 : -1;
        let err = dx - dy;

        let x = start.x;
        let y = start.y;

        while (true) {
            points.push({ x, y });

            if (x === end.x && y === end.y) break;

            const e2 = 2 * err;
            if (e2 > -dy) {
                err -= dy;
                x += sx;
            }
            if (e2 < dx) {
                err += dx;
                y += sy;
            }
        }

        return points;
    }

    /**
     * Generate points for a rectangle
     * @param {Object} topLeft - Top-left corner {x, y}
     * @param {number} width - Rectangle width
     * @param {number} height - Rectangle height
     * @returns {Array} Points forming rectangle outline
     */
    static generateRectangle(topLeft, width, height) {
        const points = [];

        // Top edge
        for (let x = 0; x < width; x++) {
            points.push({ x: topLeft.x + x, y: topLeft.y });
        }

        // Right edge
        for (let y = 1; y < height; y++) {
            points.push({ x: topLeft.x + width - 1, y: topLeft.y + y });
        }

        // Bottom edge
        if (height > 1) {
            for (let x = width - 2; x >= 0; x--) {
                points.push({ x: topLeft.x + x, y: topLeft.y + height - 1 });
            }
        }

        // Left edge
        if (width > 1) {
            for (let y = height - 2; y > 0; y--) {
                points.push({ x: topLeft.x, y: topLeft.y + y });
            }
        }

        return points;
    }

    /**
     * Generate points for a filled rectangle
     * @param {Object} topLeft - Top-left corner {x, y}
     * @param {number} width - Rectangle width
     * @param {number} height - Rectangle height
     * @returns {Array} All points within rectangle
     */
    static generateFilledRectangle(topLeft, width, height) {
        const points = [];

        for (let x = 0; x < width; x++) {
            for (let y = 0; y < height; y++) {
                points.push({ x: topLeft.x + x, y: topLeft.y + y });
            }
        }

        return points;
    }

    /**
     * Generate points for a circle outline
     * @param {Object} center - Center point {x, y}
     * @param {number} radius - Circle radius
     * @returns {Array} Points forming circle outline
     */
    static generateCircle(center, radius) {
        const points = [];

        // Use Bresenham's circle algorithm
        let x = radius;
        let y = 0;
        let err = 0;

        while (x >= y) {
            points.push({ x: center.x + x, y: center.y + y });
            points.push({ x: center.x + y, y: center.y + x });
            points.push({ x: center.x - y, y: center.y + x });
            points.push({ x: center.x - x, y: center.y + y });
            points.push({ x: center.x - x, y: center.y - y });
            points.push({ x: center.x - y, y: center.y - x });
            points.push({ x: center.x + y, y: center.y - x });
            points.push({ x: center.x + x, y: center.y - y });

            if (err <= 0) {
                y += 1;
                err += 2 * y + 1;
            }

            if (err > 0) {
                x -= 1;
                err -= 2 * x + 1;
            }
        }

        // Remove duplicates
        const unique = new Map();
        points.forEach(p => {
            unique.set(`${p.x},${p.y}`, p);
        });

        return Array.from(unique.values());
    }

    /**
     * Generate points for a cross shape
     * @param {Object} center - Center point {x, y}
     * @param {number} armLength - Length of cross arms
     * @returns {Array} Points forming cross shape
     */
    static generateCross(center, armLength) {
        const points = [];

        // Vertical arm
        for (let i = -armLength; i <= armLength; i++) {
            points.push({ x: center.x, y: center.y + i });
        }

        // Horizontal arm
        for (let i = -armLength; i <= armLength; i++) {
            if (i !== 0) { // Don't duplicate center
                points.push({ x: center.x + i, y: center.y });
            }
        }

        return points;
    }

    /**
     * Generate points for an H shape
     * @param {Object} center - Center point {x, y}
     * @param {number} width - Total width of H
     * @param {number} height - Total height of H
     * @returns {Array} Points forming H shape
     */
    static generateHShape(center, width, height) {
        const points = [];
        const halfWidth = Math.floor(width / 2);
        const halfHeight = Math.floor(height / 2);

        // Left vertical bar
        for (let y = -halfHeight; y <= halfHeight; y++) {
            points.push({ x: center.x - halfWidth, y: center.y + y });
        }

        // Right vertical bar
        for (let y = -halfHeight; y <= halfHeight; y++) {
            points.push({ x: center.x + halfWidth, y: center.y + y });
        }

        // Horizontal crossbar
        for (let x = -halfWidth; x <= halfWidth; x++) {
            points.push({ x: center.x + x, y: center.y });
        }

        // Remove duplicates
        const unique = new Map();
        points.forEach(p => {
            unique.set(`${p.x},${p.y}`, p);
        });

        return Array.from(unique.values());
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Geometry;
}
