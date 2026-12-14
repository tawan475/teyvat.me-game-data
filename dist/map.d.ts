/**
 * The web map's game data (from v7.2.x): the maps (tile geometry on gi-cdn,
 * the HoYoLAB transform), the points a player unlocks (Teleport Waypoints,
 * Statues of The Seven, domain entrances), the game's region switch panel and
 * the underground layers (groups, floors, their outlines and floor
 * pictures).
 *
 *   const map = await loadMap()                 // data/map.json
 *   const shapes = await loadFloorShapes()      // data/map-floors.json, a separate chunk
 *   const ranges = await loadFloorRanges()      // the same file: heights of floors without outlines
 *   const at = await loadFloorAt()              // at(scene, x, y, z) → floor id, 0 = surface
 *   const text = await mapText('ja')            // data/text/map-<lang>.json, English fallback
 *
 * Point ids are scene × 100000 + point, the same ids as the collections'
 * `scenePoints`. Projection: px at maxZoom = ((zOrigin − z) · ppu,
 * (xOrigin − x) · ppu); screen right = −z, up = +x. Tiles and floor
 * pictures live under MAP_HOST (src/image-url.ts).
 */
export interface MapInfo {
    /** Slug: 'teyvat', 'enkanomiya', 'chasm', 'sea-of-bygone-eras', 'ancient-sacred-mountain', 'frost-moon', 'temple-of-space'. */
    id: string;
    scene: number;
    /** Tile revision on gi-cdn: map/<id>/<rev>/tiles/<z>/<x>/<y>.webp */
    rev: string;
    /** 512 */
    tile: number;
    /** Finest native zoom level. */
    maxZoom: number;
    /** Px per game unit at maxZoom. */
    ppu: number;
    /** Game x at pixel row 0. */
    xOrigin: number;
    /** Game z at pixel column 0. */
    zOrigin: number;
    /** Px at maxZoom. */
    width: number;
    height: number;
    /** HoYoLAB map: hx = -s*z + a, hy = -s*x + b */
    hoyolab?: {
        mapId: number;
        a: number;
        b: number;
        s: number;
    };
}
/** Append-only. */
export type PointKind = 'waypoint' | 'statue' | 'domain';
export interface MapPoint {
    /** scene * 100000 + point (same ids as collections' scenePoints). */
    id: number;
    scene: number;
    point: number;
    kind: PointKind;
    /** Game units, 1 decimal. */
    x: number;
    y: number;
    z: number;
    /** WorldArea LEVEL_1 id (`areaID1`, same as collections' scenePoints `area`), 0 if none. */
    area: number;
    /** MapLayerFloor id, 0 = surface. */
    floor: number;
    /** Bit 0 hiddenUntilUnlocked, bit 1 underwater. */
    flags: number;
}
/** A row of the game's region switch panel (MapTagDataConfigData). */
export interface MapRegion {
    id: number;
    /** The panel's group: 10 Teyvat's regions, 20 other areas, 30 special spaces, 40 events. */
    group: number;
    /** The game's sort value (the panel shows high first). */
    sort: number;
    scenes: number[];
    /** Where the map centres (game units); 0, 0 when the game names no spot. */
    x: number;
    z: number;
    /** The waypoint the spot comes from (a point of scenes[0]), 0 if none. */
    point: number;
}
export interface LayerGroup {
    id: number;
    scene: number;
    /** The floor the game opens first: always one of `floors`. */
    defaultFloor: number;
    /** The group's WorldArea area id (as MapPoint.area), 0 if none. */
    area: number;
    /** Bounds in game units (the outline file's), 0 when the game has no outline. */
    x0: number;
    z0: number;
    x1: number;
    z1: number;
    /** Its floors, the highest level first. */
    floors: number[];
    /**
     * The groups the game shows together with this one (MapLayerGroup's linked
     * groups, same scene; appended in v7.2.14). Absent when none.
     */
    links?: number[];
}
/** A floor picture `${MAP_HOST}floors/${FLOOR_REV}/${layer}.webp`, centred at x, z, w × h game units. */
export interface FloorPicture {
    layer: number;
    x: number;
    z: number;
    w: number;
    h: number;
}
export interface LayerFloor {
    id: number;
    group: number;
    level: number;
    /** Every built picture layer of the floor, drawn in layer order; absent when it has none. */
    pictures?: FloorPicture[];
}
export interface FloorShape {
    floor: number;
    polys: {
        y0: number;
        y1: number;
        pts: [number, number][];
    }[];
}
/**
 * A floor the game draws no outline for: the heights (game units, 1 decimal) the scene's own
 * points on it stand at. Inside its group's box only (src/map-floor.ts).
 */
export interface FloorRange {
    floor: number;
    y0: number;
    y1: number;
}
export interface MapText {
    maps: Record<string, string>;
    regions: Record<string, string>;
    floors: Record<string, string>;
    points: Record<string, string>;
    labels: {
        waypoint: string;
        statue: string;
        domain: string;
    };
}
export interface MapData {
    maps: MapInfo[];
    points: MapPoint[];
    regions: MapRegion[];
    groups: LayerGroup[];
    floors: LayerFloor[];
}
/** Each section's columns, in file order (rows are arrays). Append-only. */
export declare const MAP_COLUMNS: {
    readonly maps: readonly ["id", "scene", "rev", "tile", "maxZoom", "ppu", "xOrigin", "zOrigin", "width", "height", "hoyolab"];
    readonly points: readonly ["id", "scene", "point", "kind", "x", "y", "z", "area", "floor", "flags"];
    readonly regions: readonly ["id", "group", "sort", "scenes", "x", "z", "point"];
    readonly groups: readonly ["id", "scene", "defaultFloor", "area", "x0", "z0", "x1", "z1", "floors", "links"];
    readonly floors: readonly ["id", "group", "level", "pictures"];
};
export type MapSection = keyof typeof MAP_COLUMNS;
/** `hoyolab` as [mapId, a, b, s]; `pictures` as [[layer, x, z, w, h], …]; null where absent. */
type Cell = number | string | number[] | number[][] | null;
/** data/map.json */
export interface MapFile {
    columns: {
        [S in MapSection]: string[];
    };
    sections: {
        [S in MapSection]: Cell[][];
    };
}
/**
 * data/map-floors.json: [floor, [[y0, y1, [[x, z], …]], …]] per floor with an outline; `ranges`
 * (appended, from v7.2.x): [floor, y0, y1] per floor without one that has a height source.
 */
export interface MapFloorsFile {
    floors: [floor: number, polys: [y0: number, y1: number, pts: [number, number][]][]][];
    ranges?: [floor: number, y0: number, y1: number][];
}
/** data/text/map-<lang>.json (another language leaves out what the game has no text for). */
export type MapTextFile = {
    [K in keyof MapText]?: Partial<MapText[K]>;
};
export declare function decodeMap(file: MapFile): MapData;
export declare function decodeFloorShapes(file: MapFloorsFile): FloorShape[];
export declare function decodeFloorRanges(file: MapFloorsFile): FloorRange[];
/** The maps, points, regions, layer groups and floors (data/map.json). */
export declare const loadMap: () => Promise<MapData>;
/** The floors' outlines (data/map-floors.json), loaded apart from loadMap. */
export declare const loadFloorShapes: () => Promise<FloorShape[]>;
/** The height ranges of floors without an outline (data/map-floors.json's `ranges`). */
export declare const loadFloorRanges: () => Promise<FloorRange[]>;
/**
 * `at(scene, x, y, z)`: the floor (MapLayerFloor id) a place is on, 0 = the surface: outlines
 * first, then the ranges inside their group's box (src/map-floor.ts `floorAt`). Loads
 * data/map.json and data/map-floors.json.
 */
export declare const loadFloorAt: () => Promise<(scene: number, x: number, y: number, z: number) => number>;
/** A language's file over English's: its own text where it has some, English elsewhere. */
export declare function mergeMapText(own: MapTextFile, en: MapTextFile | null): MapText;
/** The map's text in a language (one of LANGUAGES; anything else reads English), English where it has none. */
export declare function mapText(lang: string): Promise<MapText>;
export {};
