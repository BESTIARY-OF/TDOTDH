/**
 * TDOTDH Enumerations
 * 
 * All enum-like constants for the dungeon system.
 */

/**
 * Room classification by area
 */
const RoomClass = {
    NUCLEUS: 'nucleus',        // Room 0: Area 1
    LOBBY: 'lobby',            // Room 1: Area 13
    AREA_8: 'area-8',          // Rooms 3, 5
    AREA_9: 'area-9',          // Room 7
    AREA_10: 'area-10',        // Rooms 2, 4, 6, 8, 9
    AREA_11: 'area-11'         // Room 10
};

/**
 * Mob types in the system
 */
const MobType = {
    AVATAR: 'avatar',          // 1 square, in nucleus
    YIN_APPENDAGE: 'yin-appendage',  // Triangle (1/2 square)
    YANG_DISCIPLE: 'yang-disciple',  // Square (from lobby)
    SQUARE: 'square',          // Yang mob (full square)
    TRIANGLE: 'triangle',      // Yin mob (1/2 square)
    BISECTED_SQUARE: 'bisected-square'  // Square split into 2 triangles
};

/**
 * Mob placement strategies
 */
const PlacementStrategy = {
    YANG_FIRST: 'yang-first',      // Place squares before triangles
    YIN_FIRST: 'yin-first',        // Place triangles before squares
    TURN_TAKING: 'turn-taking',    // Alternate square/triangle
    RANDOM: 'random'               // Non-deterministic placement
};

/**
 * Special square designations
 */
const SpecialSquare = {
    ENTRANCE: 'entrance',      // Nucleus (Kether, stairs down)
    EXIT: 'exit',              // Room 10 square (Malkuth, stairs up)
    NONE: 'none'
};

/**
 * Triangle orientations (half-square triangles)
 */
const TriangleOrientation = {
    NE: 'ne',  // Northeast (upper-right)
    SE: 'se',  // Southeast (lower-right)
    SW: 'sw',  // Southwest (lower-left)
    NW: 'nw'   // Northwest (upper-left)
};
