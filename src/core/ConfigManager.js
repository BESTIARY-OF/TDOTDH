// Configuration management system for TDOTDH

class ConfigManager {
    constructor() {
        this.schemas = new Map();
        this.templates = new Map();
        this.setupDefaultSchemas();
        this.loadDefaultTemplates();
    }

    /**
     * Setup default configuration schemas
     */
    setupDefaultSchemas() {
        this.schemas.set('room', {
            type: 'object',
            properties: {
                name: { type: 'string', required: true },
                area: { type: 'number', required: true, min: 1, max: 100 },
                squares: { type: 'array', items: { type: 'string' } },
                constraints: {
                    type: 'object',
                    properties: {
                        contiguity: { type: 'boolean', default: true },
                        symmetry_x: { type: 'boolean', default: false },
                        symmetry_y: { type: 'boolean', default: false },
                        single_boundary: { type: 'boolean', default: true },
                        convexity: { type: 'boolean', default: false }
                    }
                },
                metadata: {
                    type: 'object',
                    properties: {
                        created: { type: 'string' },
                        author: { type: 'string' },
                        version: { type: 'string' },
                        description: { type: 'string' }
                    }
                }
            }
        });

        this.schemas.set('dungeon', {
            type: 'object',
            properties: {
                name: { type: 'string', required: true },
                grid_size: { type: 'array', items: { type: 'number' }, length: 2 },
                rooms: { type: 'array', items: { $ref: '#/schemas/room' } },
                connections: { type: 'array' },
                generation_rules: { type: 'object' }
            }
        });
    }

    /**
     * Load default room templates
     */
    loadDefaultTemplates() {
        this.templates.set('h_shape_10', {
            name: 'H-Shaped Hall',
            area: 10,
            squares: ['3,2', '4,2', '6,2', '7,2', '5,3', '3,4', '4,4', '5,4', '6,4', '7,4'],
            constraints: {
                contiguity: true,
                symmetry_x: true,
                symmetry_y: false,
                single_boundary: true
            },
            metadata: {
                description: 'Classic H-shaped great hall with bilateral symmetry',
                version: '1.0'
            }
        });

        this.templates.set('cross_9', {
            name: 'Cross Chamber',
            area: 9,
            squares: ['5,2', '4,3', '5,3', '6,3', '5,4', '4,5', '5,5', '6,5', '5,6'],
            constraints: {
                contiguity: true,
                symmetry_x: true,
                symmetry_y: true,
                single_boundary: true
            },
            metadata: {
                description: 'Cross-shaped chamber with full bilateral symmetry',
                version: '1.0'
            }
        });

        this.templates.set('square_9', {
            name: 'Square Chamber',
            area: 9,
            squares: ['4,3', '5,3', '6,3', '4,4', '5,4', '6,4', '4,5', '5,5', '6,5'],
            constraints: {
                contiguity: true,
                symmetry_x: true,
                symmetry_y: true,
                single_boundary: true,
                convexity: true
            },
            metadata: {
                description: 'Simple square chamber',
                version: '1.0'
            }
        });
    }

    /**
     * Generate YAML configuration from room data
     * @param {Set} roomSquares - Set of room squares
     * @param {Object} options - Configuration options
     * @returns {string} YAML configuration string
     */
    generateConfig(roomSquares, options = {}) {
        const config = this.createRoomConfig(roomSquares, options);
        return this.toYAML(config);
    }

    /**
     * Create room configuration object
     * @param {Set} roomSquares - Set of room squares
     * @param {Object} options - Configuration options
     * @returns {Object} Room configuration
     */
    createRoomConfig(roomSquares, options = {}) {
        const squares = Array.from(roomSquares).sort();

        return {
            room: {
                name: options.name || 'Custom Room',
                area: squares.length,
                squares: squares,
                constraints: {
                    contiguity: options.contiguity !== undefined ? options.contiguity : true,
                    symmetry_x: options.symmetryX || false,
                    symmetry_y: options.symmetryY || false,
                    single_boundary: options.singleBoundary !== undefined ? options.singleBoundary : true,
                    convexity: options.convexity || false
                },
                shape_analysis: this.analyzeShape(roomSquares),
                combinatorics: this.calculateCombinatorics(roomSquares, options),
                metadata: {
                    created: new Date().toISOString(),
                    author: 'TDOTDH Designer v1',
                    version: '1.0',
                    description: options.description || 'Room created with TDOTDH Designer'
                }
            }
        };
    }

    /**
     * Analyze room shape properties
     * @param {Set} roomSquares - Set of room squares
     * @returns {Object} Shape analysis
     */
    analyzeShape(roomSquares) {
        const coords = Array.from(roomSquares).map(square => {
            const [x, y] = square.split(',').map(Number);
            return [x, y];
        });

        const minX = Math.min(...coords.map(([x, y]) => x));
        const maxX = Math.max(...coords.map(([x, y]) => x));
        const minY = Math.min(...coords.map(([x, y]) => y));
        const maxY = Math.max(...coords.map(([x, y]) => y));

        const width = maxX - minX + 1;
        const height = maxY - minY + 1;
        const boundingArea = width * height;
        const density = roomSquares.size / boundingArea;

        return {
            bounding_box: {
                min_x: minX,
                max_x: maxX,
                min_y: minY,
                max_y: maxY,
                width: width,
                height: height
            },
            density: Math.round(density * 100) / 100,
            compactness: this.calculateCompactness(roomSquares),
            center_of_mass: this.calculateCenterOfMass(coords)
        };
    }

    /**
     * Calculate shape compactness (area to perimeter ratio)
     * @param {Set} roomSquares - Set of room squares
     * @returns {number} Compactness measure
     */
    calculateCompactness(roomSquares) {
        const area = roomSquares.size;
        const perimeter = this.calculatePerimeter(roomSquares);

        // Isoperimetric ratio (closer to 1 is more compact)
        return (4 * Math.PI * area) / (perimeter * perimeter);
    }

    /**
     * Calculate perimeter of room shape
     * @param {Set} roomSquares - Set of room squares
     * @returns {number} Perimeter length
     */
    calculatePerimeter(roomSquares) {
        let perimeter = 0;

        for (const square of roomSquares) {
            const [x, y] = square.split(',').map(Number);
            const neighbors = [
                `${x-1},${y}`, `${x+1},${y}`, `${x},${y-1}`, `${x},${y+1}`
            ];

            // Count edges that border empty squares
            for (const neighbor of neighbors) {
                if (!roomSquares.has(neighbor)) {
                    perimeter++;
                }
            }
        }

        return perimeter;
    }

    /**
     * Calculate center of mass of room shape
     * @param {Array} coords - Array of [x, y] coordinates
     * @returns {Object} Center of mass coordinates
     */
    calculateCenterOfMass(coords) {
        const sumX = coords.reduce((sum, [x, y]) => sum + x, 0);
        const sumY = coords.reduce((sum, [x, y]) => sum + y, 0);

        return {
            x: Math.round((sumX / coords.length) * 100) / 100,
            y: Math.round((sumY / coords.length) * 100) / 100
        };
    }

    /**
     * Calculate combinatorial properties
     * @param {Set} roomSquares - Set of room squares
     * @param {Object} options - Configuration options
     * @returns {Object} Combinatorial analysis
     */
    calculateCombinatorics(roomSquares, options = {}) {
        const area = roomSquares.size;
        const totalSquares = 100; // 10x10 grid
        const availableSquares = totalSquares - area;

        return {
            placement_combinations: {
                total_squares: totalSquares,
                room_area: area,
                available_squares: availableSquares,
                combinations: this.combination(availableSquares, area),
                formula: `C(${availableSquares}, ${area})`
            },
            constraint_reductions: this.analyzeConstraintReductions(roomSquares, options),
            complexity_analysis: this.analyzeComplexity(roomSquares)
        };
    }

    /**
     * Analyze how constraints reduce the solution space
     * @param {Set} roomSquares - Set of room squares
     * @param {Object} options - Configuration options
     * @returns {Object} Constraint reduction analysis
     */
    analyzeConstraintReductions(roomSquares, options) {
        const reductions = {};

        if (options.symmetryX) {
            reductions.symmetry_x = {
                description: 'Bilateral symmetry along X-axis',
                estimated_reduction: 0.5,
                note: 'Approximately halves solution space'
            };
        }

        if (options.symmetryY) {
            reductions.symmetry_y = {
                description: 'Bilateral symmetry along Y-axis',
                estimated_reduction: 0.5,
                note: 'Approximately halves solution space'
            };
        }

        if (options.contiguity) {
            reductions.contiguity = {
                description: 'Connected component constraint',
                estimated_reduction: 0.3,
                note: 'Significant reduction for larger areas'
            };
        }

        return reductions;
    }

    /**
     * Analyze computational complexity
     * @param {Set} roomSquares - Set of room squares
     * @returns {Object} Complexity analysis
     */
    analyzeComplexity(roomSquares) {
        const area = roomSquares.size;
        const combinations = this.combination(100 - area, area);

        const categories = [
            { max: 100, level: 'trivial', approach: 'brute_force' },
            { max: 10000, level: 'manageable', approach: 'enumeration' },
            { max: 1000000, level: 'challenging', approach: 'heuristic' },
            { max: Infinity, level: 'intractable', approach: 'approximation' }
        ];

        const category = categories.find(cat => combinations <= cat.max);

        return {
            combinations: combinations,
            complexity_level: category.level,
            recommended_approach: category.approach,
            feasible_exhaustive_search: combinations <= 10000
        };
    }

    /**
     * Calculate combination C(n,k)
     * @param {number} n - Total items
     * @param {number} k - Items to choose
     * @returns {number} Combination count
     */
    combination(n, k) {
        if (k > n) return 0;
        if (k === 0 || k === n) return 1;

        k = Math.min(k, n - k);
        let result = 1;

        for (let i = 0; i < k; i++) {
            result = result * (n - i) / (i + 1);
        }

        return Math.round(result);
    }

    /**
     * Convert configuration object to YAML string
     * @param {Object} config - Configuration object
     * @returns {string} YAML string
     */
    toYAML(config, indent = 0) {
        const spaces = '  '.repeat(indent);
        let yaml = '';

        for (const [key, value] of Object.entries(config)) {
            if (value === null || value === undefined) {
                yaml += `${spaces}${key}: null\n`;
            } else if (typeof value === 'object' && !Array.isArray(value)) {
                yaml += `${spaces}${key}:\n`;
                yaml += this.toYAML(value, indent + 1);
            } else if (Array.isArray(value)) {
                yaml += `${spaces}${key}:\n`;
                for (const item of value) {
                    if (typeof item === 'object') {
                        yaml += `${spaces}  -\n`;
                        yaml += this.toYAML(item, indent + 2);
                    } else {
                        yaml += `${spaces}  - ${this.yamlValue(item)}\n`;
                    }
                }
            } else {
                yaml += `${spaces}${key}: ${this.yamlValue(value)}\n`;
            }
        }

        return yaml;
    }

    /**
     * Format value for YAML
     * @param {*} value - Value to format
     * @returns {string} Formatted YAML value
     */
    yamlValue(value) {
        if (typeof value === 'string') {
            // Quote strings that need quoting
            if (value.includes(':') || value.includes('#') || value.includes('\n')) {
                return `"${value.replace(/"/g, '\\"')}"`;
            }
            return value;
        }
        return value.toString();
    }

    /**
     * Parse YAML configuration
     * @param {string} yamlString - YAML configuration string
     * @returns {Object} Parsed configuration
     */
    parseYAML(yamlString) {
        // Simplified YAML parser for basic structures
        // In a real implementation, use a proper YAML library

        const lines = yamlString.split('\n');
        const result = {};
        const stack = [result];
        let currentIndent = 0;

        for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed || trimmed.startsWith('#')) continue;

            const indent = line.length - line.trimLeft().length;
            const [key, ...valueParts] = trimmed.split(':');
            const value = valueParts.join(':').trim();

            // Handle indentation changes
            while (stack.length > 1 && indent <= currentIndent) {
                stack.pop();
                currentIndent -= 2;
            }

            const current = stack[stack.length - 1];

            if (value === '') {
                // Object
                current[key] = {};
                stack.push(current[key]);
                currentIndent = indent;
            } else if (value.startsWith('-')) {
                // Array
                if (!current[key]) current[key] = [];
                current[key].push(value.substring(1).trim());
            } else {
                // Value
                current[key] = this.parseYAMLValue(value);
            }
        }

        return result;
    }

    /**
     * Parse YAML value with type conversion
     * @param {string} value - String value from YAML
     * @returns {*} Parsed value with correct type
     */
    parseYAMLValue(value) {
        if (value === 'null') return null;
        if (value === 'true') return true;
        if (value === 'false') return false;

        const num = parseFloat(value);
        if (!isNaN(num) && isFinite(num)) return num;

        // Remove quotes if present
        if ((value.startsWith('"') && value.endsWith('"')) ||
            (value.startsWith("'") && value.endsWith("'"))) {
            return value.slice(1, -1);
        }

        return value;
    }

    /**
     * Validate configuration against schema
     * @param {Object} config - Configuration to validate
     * @param {string} schemaName - Schema name to validate against
     * @returns {Object} Validation result
     */
    validateConfig(config, schemaName) {
        const schema = this.schemas.get(schemaName);
        if (!schema) {
            return { valid: false, errors: [`Unknown schema: ${schemaName}`] };
        }

        return this.validateAgainstSchema(config, schema);
    }

    /**
     * Validate object against schema
     * @param {Object} obj - Object to validate
     * @param {Object} schema - Schema definition
     * @returns {Object} Validation result
     */
    validateAgainstSchema(obj, schema) {
        const errors = [];

        // Check required properties
        if (schema.properties) {
            for (const [propName, propSchema] of Object.entries(schema.properties)) {
                if (propSchema.required && !(propName in obj)) {
                    errors.push(`Missing required property: ${propName}`);
                }
            }
        }

        // Validate each property
        for (const [key, value] of Object.entries(obj)) {
            if (schema.properties && schema.properties[key]) {
                const propErrors = this.validateProperty(value, schema.properties[key], key);
                errors.push(...propErrors);
            }
        }

        return {
            valid: errors.length === 0,
            errors: errors
        };
    }

    /**
     * Validate individual property
     * @param {*} value - Property value
     * @param {Object} schema - Property schema
     * @param {string} propertyName - Property name for error messages
     * @returns {Array} Array of error messages
     */
    validateProperty(value, schema, propertyName) {
        const errors = [];

        // Type validation
        if (schema.type) {
            const actualType = Array.isArray(value) ? 'array' : typeof value;
            if (actualType !== schema.type) {
                errors.push(`Property ${propertyName} should be ${schema.type}, got ${actualType}`);
            }
        }

        // Range validation for numbers
        if (schema.type === 'number') {
            if (schema.min !== undefined && value < schema.min) {
                errors.push(`Property ${propertyName} should be >= ${schema.min}`);
            }
            if (schema.max !== undefined && value > schema.max) {
                errors.push(`Property ${propertyName} should be <= ${schema.max}`);
            }
        }

        // Array validation
        if (schema.type === 'array') {
            if (schema.length !== undefined && value.length !== schema.length) {
                errors.push(`Property ${propertyName} should have length ${schema.length}`);
            }
        }

        return errors;
    }

    /**
     * Get available templates
     * @returns {Array} Array of template names and descriptions
     */
    getTemplates() {
        return Array.from(this.templates.entries()).map(([key, template]) => ({
            key: key,
            name: template.name,
            area: template.area,
            description: template.metadata?.description || 'No description'
        }));
    }

    /**
     * Get template by key
     * @param {string} key - Template key
     * @returns {Object} Template configuration
     */
    getTemplate(key) {
        return this.templates.get(key);
    }

    /**
     * Save template
     * @param {string} key - Template key
     * @param {Object} template - Template configuration
     */
    saveTemplate(key, template) {
        this.templates.set(key, template);
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ConfigManager;
}
