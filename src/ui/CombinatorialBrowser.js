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
        this.currentRoomClass = RoomClass.YANG_8_YIN_4;
        this.allShapes = [];
        this.currentShapeIndex = 0;
        this.currentShape = null;

        // Global UI state (persists across shape navigation)
        this.currentStrategy = PlacementStrategy.YANG_FIRST;
        this.showMobs = false; // Start with mobs hidden
        this.pageSize = 9; // Default page size for grid navigation
        this.viewMode = 'grid'; // 'single' or 'grid'
        
        // Per-shape placement state (cached by shape index)
        this.placementCache = {}; // { shapeIndex: { placements: [], index: 0 } }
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
    async initialize(roomClass = RoomClass.YANG_8_YIN_4, maxShapes = 100) {
        this.currentRoomClass = roomClass;
        this.maxShapes = maxShapes;
        
        // Show loading message
        this.showStatus(`Enumerating up to ${maxShapes} shapes...`);

        // Enumerate shapes using async generator
        await this._enumerateShapesAsync(roomClass, maxShapes);

        // Load first shape
        if (this.allShapes.length > 0) {
            this.currentShapeIndex = 0;
            this.loadShape(0);
        }

        this.render();
        this.updateUI();
    }

    /**
     * Enumerate shapes using async generator (non-blocking)
     */
    async _enumerateShapesAsync(roomClass, maxShapes) {
        this.allShapes = [];
        const targetArea = this._getRoomClassArea(roomClass);
        
        const generator = this.shapeEnumerator.enumerateShapes(targetArea);
        
        for await (const shape of generator) {
            this.allShapes.push(shape);
            
            // Update progress every 10 shapes
            if (this.allShapes.length % 10 === 0) {
                this.showStatus(`Found ${this.allShapes.length} shapes...`);
            }
            
            // Stop at max shapes for prototype
            if (this.allShapes.length >= maxShapes) {
                console.log(`[Browser] Stopped at ${maxShapes} shapes limit`);
                break;
            }
        }
        
        this.showStatus(`Enumeration complete: ${this.allShapes.length} shapes`);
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

        // Restore cached placements for this shape if available
        if (this.placementCache[index]) {
            this.allPlacements = this.placementCache[index].placements;
            this.currentPlacementIndex = this.placementCache[index].index;
            this.currentPlacement = this.allPlacements[this.currentPlacementIndex];
        } else {
            // No cached placements yet
            this.allPlacements = [];
            this.currentPlacementIndex = 0;
            this.currentPlacement = null;
        }

        this.render();
        this.updateUI();
    }

    /**
     * Enumerate mob placements for current shape (async generator, max 1000)
     */
    async enumeratePlacements(maxPlacements = 1000) {
        if (!this.currentShape) return;

        this.showStatus(`Enumerating up to ${maxPlacements} placements...`);
        this.allPlacements = [];

        const composition = this._getRoomClassMobComposition(this.currentRoomClass);
        this.mobPlacementGenerator = new MobPlacementGenerator(this.currentShape, composition);

        // Generate placements using async generator
        const generator = this.mobPlacementGenerator.generatePlacements(this.currentStrategy);
        
        for await (const placement of generator) {
            this.allPlacements.push(placement);
            
            // Update progress every 100 placements
            if (this.allPlacements.length % 100 === 0) {
                this.showStatus(`Found ${this.allPlacements.length} placements...`);
            }
            
            // Stop at max for prototype
            if (this.allPlacements.length >= maxPlacements) {
                console.log(`[Browser] Stopped at ${maxPlacements} placements limit`);
                break;
            }
        }
        
        // Cache placements for this shape
        this.placementCache[this.currentShapeIndex] = {
            placements: this.allPlacements,
            index: 0
        };

        this.showStatus(`Enumeration complete: ${this.allPlacements.length} placements`);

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
     * Navigate to next page of shapes
     */
    nextShapePage() {
        const nextIndex = Math.min(
            this.currentShapeIndex + this.pageSize,
            this.allShapes.length - 1
        );
        this.loadShape(nextIndex);
    }

    /**
     * Navigate to previous page of shapes
     */
    previousShapePage() {
        const prevIndex = Math.max(
            this.currentShapeIndex - this.pageSize,
            0
        );
        this.loadShape(prevIndex);
    }

    /**
     * Navigate to next placement
     */
    nextPlacement() {
        if (this.currentPlacementIndex < this.allPlacements.length - 1) {
            this.currentPlacementIndex++;
            this.currentPlacement = this.allPlacements[this.currentPlacementIndex];
            
            // Update cache
            if (this.placementCache[this.currentShapeIndex]) {
                this.placementCache[this.currentShapeIndex].index = this.currentPlacementIndex;
            }
            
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
            
            // Update cache
            if (this.placementCache[this.currentShapeIndex]) {
                this.placementCache[this.currentShapeIndex].index = this.currentPlacementIndex;
            }
            
            this.render();
            this.updateUI();
        }
    }
    
    /**
     * Navigate to next page of placements
     */
    nextPlacementPage() {
        const nextIndex = Math.min(
            this.currentPlacementIndex + this.pageSize,
            this.allPlacements.length - 1
        );
        if (nextIndex !== this.currentPlacementIndex) {
            this.currentPlacementIndex = nextIndex;
            this.currentPlacement = this.allPlacements[this.currentPlacementIndex];
            
            // Update cache
            if (this.placementCache[this.currentShapeIndex]) {
                this.placementCache[this.currentShapeIndex].index = this.currentPlacementIndex;
            }
            
            this.render();
            this.updateUI();
        }
    }

    /**
     * Navigate to previous page of placements
     */
    previousPlacementPage() {
        const prevIndex = Math.max(
            this.currentPlacementIndex - this.pageSize,
            0
        );
        if (prevIndex !== this.currentPlacementIndex) {
            this.currentPlacementIndex = prevIndex;
            this.currentPlacement = this.allPlacements[this.currentPlacementIndex];
            
            // Update cache
            if (this.placementCache[this.currentShapeIndex]) {
                this.placementCache[this.currentShapeIndex].index = this.currentPlacementIndex;
            }
            
            this.render();
            this.updateUI();
        }
    }

    /**
     * Toggle mob visibility
     */
    toggleMobVisibility() {
        this.showMobs = !this.showMobs;
        this.render();
        this.updateUI();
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
        console.log('[Render] Mode:', this.viewMode, 'Shapes:', this.allShapes.length, 'Current index:', this.currentShapeIndex);
        
        if (this.viewMode === 'grid') {
            // Grid view: show page of 9 shapes
            const pageStart = Math.floor(this.currentShapeIndex / this.pageSize) * this.pageSize;
            console.log('[Render] Grid mode - pageStart:', pageStart, 'pageSize:', this.pageSize);
            this.renderer.renderShapeGrid(
                this.allShapes,
                pageStart,
                3, // 3x3 grid
                this.currentShapeIndex
            );
        } else {
            // Single view: show one shape with mobs
            console.log('[Render] Single mode - shape:', this.currentShape);
            const mobsToRender = this.showMobs ? (this.currentPlacement || []) : [];
            this.renderer.renderShapeWithMobs(
                this.currentShape,
                mobsToRender
            );
        }
    }

    /**
     * Toggle between single and grid view modes
     */
    toggleViewMode() {
        this.viewMode = (this.viewMode === 'single') ? 'grid' : 'single';
        this.render();
        this.updateUI();
    }

    /**
     * Update UI controls
     */
    updateUI() {
        const depthDisplay = document.getElementById('depth-display');
        if (depthDisplay) {
            let depthText = `${this.currentRoomClass} → `;
            
            // Shape counter with page info
            const shapePage = Math.floor(this.currentShapeIndex / this.pageSize) + 1;
            const totalShapePages = Math.ceil(this.allShapes.length / this.pageSize);
            depthText += `Shape ${this.currentShapeIndex + 1} of ${this.allShapes.length}`;
            depthText += ` (Page ${shapePage}/${totalShapePages})`;
            
            if (this.allPlacements.length > 0) {
                depthText += ` → ${this.currentStrategy} → `;
                
                // Placement counter with page info
                const placementPage = Math.floor(this.currentPlacementIndex / this.pageSize) + 1;
                const totalPlacementPages = Math.ceil(this.allPlacements.length / this.pageSize);
                depthText += `Placement ${this.currentPlacementIndex + 1} of ${this.allPlacements.length}`;
                depthText += ` (Page ${placementPage}/${totalPlacementPages})`;
            }

            depthDisplay.textContent = depthText;
        }
    }

    /**
     * Show status message in UI
     */
    showStatus(message) {
        console.log(`[Status] ${message}`);
        const statusDisplay = document.getElementById('status-display');
        if (statusDisplay) {
            statusDisplay.textContent = message;
        }
    }
}

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { CombinatorialBrowser };
}
