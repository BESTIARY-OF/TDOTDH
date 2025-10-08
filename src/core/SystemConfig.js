/**
 * TDOTDH System Configuration
 * 
 * Single source of truth for all system data.
 * Config embedded inline for synchronous access.
 */

class SystemConfig {
    constructor() {
        // Embed config inline to avoid async loading issues
        this.config = {"dungeon":{"totalArea":100,"totalMobs":122,"totalRooms":11},"innerCircle":{"room0":{"name":"Nucleus","kabbalah":"Kether of Kether","area":1,"mobs":{"avatar":1,"yinAppendages":2},"special":"entrance"},"room1":{"name":"Lobby","kabbalah":"Chokmah of Kether","area":13,"mobs":{"yangDisciples":12}}},"roomClasses":{"area-8":{"area":8,"mobs":{"squares":4,"triangles":8},"yangMobs":4,"yinMobs":8,"label":"Area-8 (4 yang, 8 yin)","rooms":[3,5],"description":"Yin-dominant rooms"},"area-9":{"area":9,"mobs":{"squares":6,"triangles":6},"yangMobs":6,"yinMobs":6,"label":"Area-9 (6 yang, 6 yin)","rooms":[7],"description":"Perfect balance"},"area-10":{"area":10,"mobs":{"squares":8,"triangles":4},"yangMobs":8,"yinMobs":4,"label":"Area-10 (8 yang, 4 yin)","rooms":[2,4,6,8,9],"description":"Yang-dominant rooms"},"area-11":{"area":11,"mobs":{"squares":10,"triangles":2},"yangMobs":10,"yinMobs":2,"label":"Area-11 (10 yang, 2 yin)","rooms":[10],"description":"Maximum yang, exit room","special":"exit"}},"placementStrategies":{"yang-first":{"label":"Yang First (squares → triangles)","description":"Place all square mobs before any triangle mobs"},"yin-first":{"label":"Yin First (triangles → squares)","description":"Place all triangle mobs before any square mobs"},"turn-taking":{"label":"Turn Taking (alternate)","description":"Alternate between placing square and triangle mobs"}},"triangleOrientations":{"ne":{"label":"Northeast","angle":0},"se":{"label":"Southeast","angle":90},"sw":{"label":"Southwest","angle":180},"nw":{"label":"Northwest","angle":270}},"ui":{"title":"🐴 The Dungeons Of The Disco Horses","subtitle":"Combinatorial Space Browser","version":"Prototype v2","colors":{"yang":"#FFD700","yin":"#32CD32","grid":"#E0E0E0","shape":"#BBDEFB"}}};
    }

    /**
     * Initialize (now synchronous, kept for compatibility)
     */
    async load() {
        // Config already loaded inline
        return this;
    }

    /**
     * Get room class configuration
     */
    getRoomClass(roomClass) {
        return this.config.roomClasses[roomClass];
    }

    /**
     * Get area for room class
     */
    getArea(roomClass) {
        return this.config.roomClasses[roomClass].area;
    }

    /**
     * Get mob composition for room class
     */
    getMobComposition(roomClass) {
        return this.config.roomClasses[roomClass].mobs;
    }

    /**
     * Get all room classes
     */
    getAllRoomClasses() {
        return Object.keys(this.config.roomClasses);
    }

    /**
     * Get placement strategy info
     */
    getStrategy(strategyKey) {
        return this.config.placementStrategies[strategyKey];
    }

    /**
     * Get all strategies
     */
    getAllStrategies() {
        return Object.keys(this.config.placementStrategies);
    }

    /**
     * Get UI configuration
     */
    getUI() {
        return this.config.ui;
    }

    /**
     * Get dungeon constraints
     */
    getDungeonConstraints() {
        return this.config.dungeon;
    }
}

// Global singleton
const CONFIG = new SystemConfig();
