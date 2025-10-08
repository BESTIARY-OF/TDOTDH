/**
 * TDOTDH System Configuration
 * 
 * Single source of truth for all system data.
 * Config embedded inline for synchronous access.
 */

class SystemConfig {
    constructor() {
        // Embed config inline to avoid async loading issues
        // NOTE: Room classes now keyed by yin/yang balance (PRIMARY)
        // Area is DERIVED from geometry: yang(squares) + yin/2(triangles in pairs)
        this.config = {"dungeon":{"totalArea":100,"totalMobs":122,"totalRooms":11},"innerCircle":{"room0":{"name":"Nucleus","kabbalah":"Kether of Kether","mobs":{"avatar":1,"yinAppendages":2},"special":"entrance"},"room1":{"name":"Lobby","kabbalah":"Chokmah of Kether","mobs":{"yangDisciples":12}}},"roomClasses":{"yang-4-yin-8":{"yangMobs":4,"yinMobs":8,"label":"4 Yang / 8 Yin (Area ~8)","rooms":[3,5],"description":"Yin-dominant rooms"},"yang-6-yin-6":{"yangMobs":6,"yinMobs":6,"label":"6 Yang / 6 Yin (Area ~9)","rooms":[7],"description":"Perfect balance"},"yang-8-yin-4":{"yangMobs":8,"yinMobs":4,"label":"8 Yang / 4 Yin (Area ~10)","rooms":[2,4,6,8,9],"description":"Yang-dominant rooms"},"yang-10-yin-2":{"yangMobs":10,"yinMobs":2,"label":"10 Yang / 2 Yin (Area ~11)","rooms":[10],"description":"Maximum yang, exit room","special":"exit"}},"placementStrategies":{"yang-first":{"label":"Yang First (squares → triangles)","description":"Place all square mobs before any triangle mobs"},"yin-first":{"label":"Yin First (triangles → squares)","description":"Place all triangle mobs before any square mobs"},"turn-taking":{"label":"Turn Taking (alternate)","description":"Alternate between placing square and triangle mobs"}},"triangleOrientations":{"ne":{"label":"Northeast","angle":0},"se":{"label":"Southeast","angle":90},"sw":{"label":"Southwest","angle":180},"nw":{"label":"Northwest","angle":270}},"ui":{"title":"🐴 The Dungeons Of The Disco Horses","subtitle":"Combinatorial Space Browser","version":"Prototype v2","colors":{"yang":"#FFD700","yin":"#32CD32","grid":"#E0E0E0","shape":"#BBDEFB"}}};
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
     * Get area for room class (DERIVED from yin/yang balance)
     * Area = yang(squares occupy 1 cell) + yin/2(triangles in pairs occupy 1 cell)
     */
    getArea(roomClass) {
        const rc = this.config.roomClasses[roomClass];
        return rc.yangMobs + (rc.yinMobs / 2);
    }

    /**
     * Get mob composition for room class
     */
    getMobComposition(roomClass) {
        const rc = this.config.roomClasses[roomClass];
        return {
            squares: rc.yangMobs,
            triangles: rc.yinMobs
        };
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
