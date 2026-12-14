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
import { floorAt, floorIndex } from "./map-floor.js";
// --- Files --------------------------------------------------------------------------------------
/** Each section's columns, in file order (rows are arrays). Append-only. */
export const MAP_COLUMNS = {
    maps: [
        'id',
        'scene',
        'rev',
        'tile',
        'maxZoom',
        'ppu',
        'xOrigin',
        'zOrigin',
        'width',
        'height',
        'hoyolab',
    ],
    points: ['id', 'scene', 'point', 'kind', 'x', 'y', 'z', 'area', 'floor', 'flags'],
    regions: ['id', 'group', 'sort', 'scenes', 'x', 'z', 'point'],
    groups: ['id', 'scene', 'defaultFloor', 'area', 'x0', 'z0', 'x1', 'z1', 'floors', 'links'],
    floors: ['id', 'group', 'level', 'pictures'],
};
/** One section's rows as objects, by the file's own column names (unknown later columns kept). */
function rowsOf(file, section) {
    const columns = file.columns[section];
    return file.sections[section].map((row) => {
        const out = {};
        columns.forEach((column, i) => {
            const value = row[i];
            if (value !== undefined && value !== null)
                out[column] = value;
        });
        return out;
    });
}
const n = (value) => (typeof value === 'number' ? value : 0);
export function decodeMap(file) {
    const maps = rowsOf(file, 'maps').map((r) => {
        const map = {
            id: String(r.id),
            scene: n(r.scene),
            rev: String(r.rev),
            tile: n(r.tile),
            maxZoom: n(r.maxZoom),
            ppu: n(r.ppu),
            xOrigin: n(r.xOrigin),
            zOrigin: n(r.zOrigin),
            width: n(r.width),
            height: n(r.height),
        };
        const h = r.hoyolab;
        if (Array.isArray(h))
            map.hoyolab = { mapId: h[0], a: h[1], b: h[2], s: h[3] };
        return map;
    });
    const points = rowsOf(file, 'points').map((r) => ({
        id: n(r.id),
        scene: n(r.scene),
        point: n(r.point),
        kind: String(r.kind),
        x: n(r.x),
        y: n(r.y),
        z: n(r.z),
        area: n(r.area),
        floor: n(r.floor),
        flags: n(r.flags),
    }));
    const regions = rowsOf(file, 'regions').map((r) => ({
        id: n(r.id),
        group: n(r.group),
        sort: n(r.sort),
        scenes: Array.isArray(r.scenes) ? r.scenes : [],
        x: n(r.x),
        z: n(r.z),
        point: n(r.point),
    }));
    const groups = rowsOf(file, 'groups').map((r) => ({
        id: n(r.id),
        scene: n(r.scene),
        defaultFloor: n(r.defaultFloor),
        area: n(r.area),
        x0: n(r.x0),
        z0: n(r.z0),
        x1: n(r.x1),
        z1: n(r.z1),
        floors: Array.isArray(r.floors) ? r.floors : [],
        ...(Array.isArray(r.links) && r.links.length ? { links: r.links } : {}),
    }));
    const floors = rowsOf(file, 'floors').map((r) => {
        const floor = { id: n(r.id), group: n(r.group), level: n(r.level) };
        const p = r.pictures;
        if (Array.isArray(p) && p.length)
            floor.pictures = p.map((q) => ({
                layer: q[0],
                x: q[1],
                z: q[2],
                w: q[3],
                h: q[4],
            }));
        return floor;
    });
    return { maps, points, regions, groups, floors };
}
export function decodeFloorShapes(file) {
    return file.floors.map(([floor, polys]) => ({
        floor,
        polys: polys.map(([y0, y1, pts]) => ({ y0, y1, pts })),
    }));
}
export function decodeFloorRanges(file) {
    return (file.ranges ?? []).map(([floor, y0, y1]) => ({ floor, y0, y1 }));
}
// --- Loaders ------------------------------------------------------------------------------------
function once(load) {
    let promise;
    return () => (promise ??= load().catch((error) => {
        promise = undefined;
        throw error;
    }));
}
/** The maps, points, regions, layer groups and floors (data/map.json). */
export const loadMap = once(async () => {
    const file = (await import('../data/map.json')).default;
    return decodeMap(file);
});
const floorsFile = once(async () => (await import('../data/map-floors.json')).default);
/** The floors' outlines (data/map-floors.json), loaded apart from loadMap. */
export const loadFloorShapes = once(async () => decodeFloorShapes(await floorsFile()));
/** The height ranges of floors without an outline (data/map-floors.json's `ranges`). */
export const loadFloorRanges = once(async () => decodeFloorRanges(await floorsFile()));
/**
 * `at(scene, x, y, z)`: the floor (MapLayerFloor id) a place is on, 0 = the surface: outlines
 * first, then the ranges inside their group's box (src/map-floor.ts `floorAt`). Loads
 * data/map.json and data/map-floors.json.
 */
export const loadFloorAt = once(async () => {
    const [map, shapes, ranges] = await Promise.all([
        loadMap(),
        loadFloorShapes(),
        loadFloorRanges(),
    ]);
    const index = floorIndex(map, shapes, ranges);
    return (scene, x, y, z) => floorAt(index, scene, x, y, z);
});
const textFiles = {
    en: () => import('../data/text/map-en.json'),
    'zh-CN': () => import('../data/text/map-zh-CN.json'),
    'zh-TW': () => import('../data/text/map-zh-TW.json'),
    ja: () => import('../data/text/map-ja.json'),
    ko: () => import('../data/text/map-ko.json'),
    es: () => import('../data/text/map-es.json'),
    fr: () => import('../data/text/map-fr.json'),
    ru: () => import('../data/text/map-ru.json'),
    th: () => import('../data/text/map-th.json'),
    vi: () => import('../data/text/map-vi.json'),
    de: () => import('../data/text/map-de.json'),
    id: () => import('../data/text/map-id.json'),
    pt: () => import('../data/text/map-pt.json'),
    it: () => import('../data/text/map-it.json'),
    tr: () => import('../data/text/map-tr.json'),
};
const textCache = new Map();
function textFile(lang) {
    const key = lang in textFiles ? lang : 'en';
    let found = textCache.get(key);
    if (!found) {
        found = textFiles[key]().then((m) => m.default);
        found.catch(() => textCache.delete(key));
        textCache.set(key, found);
    }
    return found;
}
/** A language's file over English's: its own text where it has some, English elsewhere. */
export function mergeMapText(own, en) {
    const pick = (key) => ({ ...en?.[key], ...own[key] });
    const labels = { ...en?.labels, ...own.labels };
    return {
        maps: pick('maps'),
        regions: pick('regions'),
        floors: pick('floors'),
        points: pick('points'),
        labels: {
            waypoint: labels.waypoint ?? '',
            statue: labels.statue ?? '',
            domain: labels.domain ?? '',
        },
    };
}
/** The map's text in a language (one of LANGUAGES; anything else reads English), English where it has none. */
export async function mapText(lang) {
    const [own, en] = await Promise.all([textFile(lang), lang === 'en' ? null : textFile('en')]);
    return mergeMapText(own, en);
}
