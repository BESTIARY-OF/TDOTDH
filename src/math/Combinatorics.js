// Combinatorics mathematical functions for TDOTDH

class Combinatorics {
    /**
     * Calculate factorial of n
     * @param {number} n - The number to calculate factorial for
     * @returns {number} n! (factorial of n)
     */
    static factorial(n) {
        if (n < 0) return 0;
        if (n === 0 || n === 1) return 1;

        let result = 1;
        for (let i = 2; i <= n; i++) {
            result *= i;
        }
        return result;
    }

    /**
     * Calculate combination C(n,k) = n! / (k! * (n-k)!)
     * @param {number} n - Total items
     * @param {number} k - Items to choose
     * @returns {number} Number of combinations
     */
    static combination(n, k) {
        if (k > n) return 0;
        if (k === 0 || k === n) return 1;

        // Use the more efficient formula: C(n,k) = C(n, n-k)
        k = Math.min(k, n - k);

        let result = 1;
        for (let i = 0; i < k; i++) {
            result = result * (n - i) / (i + 1);
        }

        return Math.round(result);
    }

    /**
     * Calculate permutation P(n,k) = n! / (n-k)!
     * @param {number} n - Total items
     * @param {number} k - Items to arrange
     * @returns {number} Number of permutations
     */
    static permutation(n, k) {
        if (k > n) return 0;
        if (k === 0) return 1;

        let result = 1;
        for (let i = 0; i < k; i++) {
            result *= (n - i);
        }

        return result;
    }

    /**
     * Calculate room placement combinations for TDOTDH
     * Given a grid with some squares already occupied,
     * calculate how many ways remaining squares can be filled
     *
     * @param {number} totalSquares - Total squares in grid (default 100 for 10x10)
     * @param {number} occupiedSquares - Already occupied squares
     * @param {number} roomArea - Area of room to place
     * @returns {number} Number of possible placements
     */
    static roomPlacements(totalSquares, occupiedSquares, roomArea) {
        const availableSquares = totalSquares - occupiedSquares;
        return this.combination(availableSquares, roomArea);
    }

    /**
     * Calculate all possible room configurations for given constraints
     * @param {Object} constraints - Room constraints object
     * @returns {Object} Configuration statistics
     */
    static analyzeConfigurationSpace(constraints) {
        const {
            gridSize = 10,
            targetArea,
            fixedSquares = 0,
            symmetryRequired = false
        } = constraints;

        const totalSquares = gridSize * gridSize;
        const availableSquares = totalSquares - fixedSquares;
        const basicCombinations = this.combination(availableSquares, targetArea);

        // Apply symmetry reduction if required
        let adjustedCombinations = basicCombinations;
        if (symmetryRequired) {
            // Rough approximation: symmetry reduces possibilities by ~50%
            adjustedCombinations = Math.floor(basicCombinations / 2);
        }

        return {
            totalSquares,
            availableSquares,
            targetArea,
            basicCombinations,
            adjustedCombinations,
            reductionFactor: symmetryRequired ? 0.5 : 1.0
        };
    }

    /**
     * Generate combinations for room placement analysis
     * @param {number} availableSquares - Squares available for placement
     * @param {number} roomArea - Size of room to place
     * @returns {Array} Array of combination calculations for different scenarios
     */
    static generatePlacementScenarios(availableSquares, roomArea) {
        const scenarios = [];

        // Calculate for different numbers of fixed squares
        for (let fixed = 0; fixed <= availableSquares - roomArea; fixed++) {
            const remaining = availableSquares - fixed;
            const combinations = this.combination(remaining, roomArea);

            scenarios.push({
                fixedSquares: fixed,
                availableSquares: remaining,
                roomArea: roomArea,
                combinations: combinations,
                formula: `C(${remaining}, ${roomArea})`
            });
        }

        return scenarios;
    }

    /**
     * Calculate multinomial coefficient for multiple room types
     * Used when placing multiple different room types in a dungeon
     * @param {number} n - Total available squares
     * @param {Array} roomAreas - Array of room areas to place
     * @returns {number} Multinomial coefficient
     */
    static multinomial(n, roomAreas) {
        const k = roomAreas.reduce((sum, area) => sum + area, 0);
        if (k > n) return 0;

        let result = this.factorial(n) / this.factorial(n - k);

        // Divide by factorial of each room area count
        roomAreas.forEach(area => {
            result /= this.factorial(area);
        });

        return Math.round(result);
    }

    /**
     * Estimate computational complexity for brute force enumeration
     * @param {number} combinations - Number of combinations to check
     * @returns {Object} Complexity analysis
     */
    static analyzeComplexity(combinations) {
        const categories = [
            { max: 100, level: 'trivial', color: 'green' },
            { max: 10000, level: 'manageable', color: 'yellow' },
            { max: 1000000, level: 'challenging', color: 'orange' },
            { max: Infinity, level: 'intractable', color: 'red' }
        ];

        const category = categories.find(cat => combinations <= cat.max);

        return {
            combinations,
            complexity: category.level,
            color: category.color,
            feasibleBruteForce: combinations <= 10000,
            recommendedApproach: combinations <= 10000 ? 'enumeration' : 'heuristic'
        };
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Combinatorics;
}
