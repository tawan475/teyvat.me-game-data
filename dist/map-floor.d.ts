/**
 * Which underground floor a place is on: the rules the map's own points were
 * put on floors with when data/map.json was built, for anyone who has a scene
 * and x, y, z but no floor (e.g. objects players report). No data imports:
 * build the index once from what `loadMap`, `loadFloorShapes` and
 * `loadFloorRanges` (src/map.ts) give, or use `loadFloorAt()` there.
 *
 *   const at = floorIndex(await loadMap(), await loadFloorShapes(), await loadFloorRanges())
 *   floorAt(at, 3, 2425.7, 243.5, 4898.3) // 3340301; 0 = the surface
 *
 * Outlines first (`floorOf`); where no outline holds the place, the height
 * ranges of floors the game draws no outline for, inside their group's box.
 */
/**
 * Game units below a floor's height range (`FLOOR_TOLERANCE`) or above it
 * (`FLOOR_TOLERANCE_ABOVE`) that still count as on that floor. Little above: a point standing over
 * a floor's top is on its ceiling, which is the surface.
 */
export declare const FLOOR_TOLERANCE = 8;
export declare const FLOOR_TOLERANCE_ABOVE = 1;
/** One outline piece: an x/z polygon with a height range. */
export interface FloorPoly {
    y0: number;
    y1: number;
    pts: readonly (readonly [number, number])[];
}
/** Whether (x, z) is inside a polygon (even-odd rule). */
export declare function inside(x: number, z: number, pts: readonly (readonly [number, number])[]): boolean;
export declare function polyArea(pts: readonly (readonly [number, number])[]): number;
/**
 * The floor a point stands on, of `shapes` (one scene's): an outline holding its x/z whose height
 * range holds its y (FLOOR_TOLERANCE below, FLOOR_TOLERANCE_ABOVE above). Several: one whose range
 * holds y exactly wins; among the others the nearest in height; then the smallest outline. 0 = none
 * (the surface).
 */
export declare function floorOf(x: number, y: number, z: number, shapes: readonly {
    floor: number;
    polys: readonly FloorPoly[];
}[]): number;
/** A floor without an outline: the heights the game's own points on it stand at. */
export interface FloorRangeBox {
    floor: number;
    y0: number;
    y1: number;
    /** Its layer group's box (game units). */
    x0: number;
    z0: number;
    x1: number;
    z1: number;
}
/**
 * The floor of a range whose group box holds (x, z) and whose heights hold y (the same
 * tolerances as outlines). Several: the nearest in height, then the smallest box, then the
 * lowest id. 0 = none.
 */
export declare function floorOfRanges(x: number, y: number, z: number, ranges: readonly FloorRangeBox[]): number;
/** Per scene: its floors' outlines and its outline-less floors' ranges. */
export interface FloorIndex {
    scenes: Map<number, {
        shapes: {
            floor: number;
            polys: FloorPoly[];
        }[];
        ranges: FloorRangeBox[];
    }>;
}
/**
 * The index `floorAt` reads, from the map data (only groups and floors are read), the outlines
 * and the height ranges. A floor or range whose group is not in `map.groups` is left out.
 */
export declare function floorIndex(map: {
    groups: readonly {
        id: number;
        scene: number;
        x0: number;
        z0: number;
        x1: number;
        z1: number;
    }[];
    floors: readonly {
        id: number;
        group: number;
    }[];
}, shapes: readonly {
    floor: number;
    polys: readonly FloorPoly[];
}[], ranges?: readonly {
    floor: number;
    y0: number;
    y1: number;
}[]): FloorIndex;
/** The floor (MapLayerFloor id) at (x, y, z) of a scene, 0 = the surface or unknown. */
export declare function floorAt(index: FloorIndex, scene: number, x: number, y: number, z: number): number;
