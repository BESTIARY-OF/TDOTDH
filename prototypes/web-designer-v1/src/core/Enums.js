/**
 * TDOTDH Enumerations
 * 
 * All enum-like constants for the dungeon system.
 */

/**
 * Room classification by yin/yang balance (PRIMARY)
 * Area is DERIVED: yang + yin/2
 */
const RoomClass = {
    NUCLEUS: 'nucleus',              // Room 0: 1 avatar, 2 yin appendages (special)
    LOBBY: 'lobby',                  // Room 1: 12 yang disciples (special)
    YANG_4_YIN_8: 'yang-4-yin-8',   // Rooms 3, 5 (Area ~8)
    YANG_6_YIN_6: 'yang-6-yin-6',   // Room 7 (Area ~9)
    YANG_8_YIN_4: 'yang-8-yin-4',   // Rooms 2, 4, 6, 8, 9 (Area ~10)
    YANG_10_YIN_2: 'yang-10-yin-2'  // Room 10 (Area ~11)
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
