/**
 * TDOTDH Combinatorial Browser
 * 
 * UI controller for navigating the combinatorial space of room shapes
 * and mob placements. Implements bidirectional navigation.
 */

class CombinatorialBrowser {
    constructor(canvasId, controlsContainerId) {
        const canvas = document.getElementById(canvasId);
        this.renderer = new BrowserRenderer(canvas);
        this.controlsContainer = document.getElementById(controlsContainerId);

        // Current state
        this.currentRoomClass = RoomClass.AREA_10;
        this.allShapes = [];
        this.currentShapeIndex = 0;
        this.currentShape = null;

        this.currentStrategy = PlacementStrategy.YANG_FIRST;
        this.allPlacements = [];
        this.currentPlacementIndex = 0;
        this.currentPlacement = null;

        // Enumerator instances
        this.shapeEnumerator = new ShapeEnumerator();
        this.mobPlacementGenerator = null;
    }

    /**
     * Initialize browser with a room class
     */
    async initialize(roomClass = RoomClass.AREA_10) {
        this.currentRoomClass = roomClass;
        
        // Show loading message
        this.showStatus('Enumerating shapes...');

        // Enumerate shapes (async to not block UI)
        await this._enumerateShapesAsync(roomClass);

        // Load first shape
        if (this.allShapes.length > 0) {
            this.currentShapeIndex = 0;
            this.loadShape(0);
        }

        this.render();
        this.updateUI();
    }

    /**
     * Enumerate shapes asynchronously
     */
    async _enumerateShapesAsync(roomClass) {
        return new Promise((resolve) => {
            setTimeout(() => {
                const targetArea = this._getRoomClassArea(roomClass);
                this.allShapes = this.shapeEnumerator.enumerateShapes(targetArea);
                resolve();
            }, 10);
        });
    }

    /**
     * Get area for room class (delegates to CONFIG)
     */
    _getRoomClassArea(roomClass) {
        return CONFIG.getArea(roomClass);
    }

    /**
     * Get mob composition for room class (delegates to CONFIG)
     */
    _getRoomClassMobComposition(roomClass) {
        return CONFIG.getMobComposition(roomClass);
    }

    /**
     * Load a specific shape by index
     */
    async loadShape(index) {
        if (index < 0 || index >= this.allShapes.length) return;

        this.currentShapeIndex = index;
        this.currentShape = this.allShapes[index];

        // Reset placement state
        this.allPlacements = [];
        this.currentPlacementIndex = 0;
        this.currentPlacement = null;

        this.render();
        this.updateUI();
    }

    /**
     * Enumerate mob placements for current shape
     */
    async enumeratePlacements() {
        if (!this.currentShape) return;

        this.showStatus('Enumerating mob placements...');

        const composition = this._getRoomClassMobComposition(this.currentRoomClass);
        this.mobPlacementGenerator = new MobPlacementGenerator(this.currentShape, composition);

        // Enumerate asynchronously
        await new Promise((resolve) => {
            setTimeout(() => {
                this.allPlacements = this.mobPlacementGenerator.generatePlacements(this.currentStrategy);
                resolve();
            }, 10);
        });

        if (this.allPlacements.length > 0) {
            this.currentPlacementIndex = 0;
            this.currentPlacement = this.allPlacements[0];
        }

        this.render();
        this.updateUI();
    }

    /**
     * Navigate to next shape
     */
    nextShape() {
        if (this.currentShapeIndex < this.allShapes.length - 1) {
            this.loadShape(this.currentShapeIndex + 1);
        }
    }

    /**
     * Navigate to previous shape
     */
    previousShape() {
        if (this.currentShapeIndex > 0) {
            this.loadShape(this.currentShapeIndex - 1);
        }
    }

    /**
     * Navigate to next placement
     */
    nextPlacement() {
        if (this.currentPlacementIndex < this.allPlacements.length - 1) {
            this.currentPlacementIndex++;
            this.currentPlacement = this.allPlacements[this.currentPlacementIndex];
            this.render();
            this.updateUI();
        }
    }

    /**
     * Navigate to previous placement
     */
    previousPlacement() {
        if (this.currentPlacementIndex > 0) {
            this.currentPlacementIndex--;
            this.currentPlacement = this.allPlacements[this.currentPlacementIndex];
            this.render();
            this.updateUI();
        }
    }

    /**
     * Change placement strategy
     */
    async changeStrategy(strategy) {
        this.currentStrategy = strategy;
        
        // Re-enumerate placements with new strategy
        if (this.currentShape) {
            await this.enumeratePlacements();
        }
    }

    /**
     * Change room class
     */
    async changeRoomClass(roomClass) {
        await this.initialize(roomClass);
    }

    /**
     * Render current state to canvas
     */
    render() {
        // Delegate to renderer
        this.renderer.renderShapeWithMobs(
            this.currentShape,
            this.currentPlacement || []
        );
    }

    /**
     * Update UI controls
     */
    updateUI() {
        const depthDisplay = document.getElementById('depth-display');
        if (depthDisplay) {
            let depthText = `${this.currentRoomClass} → `;
            depthText += `Shape ${this.currentShapeIndex + 1} of ${this.allShapes.length}`;
            
            if (this.allPlacements.length > 0) {
                depthText += ` → ${this.currentStrategy} → `;
                depthText += `Placement ${this.currentPlacementIndex + 1} of ${this.allPlacements.length}`;
            }

            depthDisplay.textContent = depthText;
        }
    }

    /**
     * Show status message
     */
    showStatus(message) {
        console.log(message);
        // TODO: Show in UI
    }
}

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { CombinatorialBrowser };
}
