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
export const FLOOR_TOLERANCE = 8;
export const FLOOR_TOLERANCE_ABOVE = 1;
/** Whether (x, z) is inside a polygon (even-odd rule). */
export function inside(x, z, pts) {
    let hit = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [xi, zi] = pts[i];
        const [xj, zj] = pts[j];
        if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi)
            hit = !hit;
    }
    return hit;
}
export function polyArea(pts) {
    let a = 0;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++)
        a += pts[j][0] * pts[i][1] - pts[i][0] * pts[j][1];
    return Math.abs(a) / 2;
}
/** How far y is outside [y0, y1] (0 = inside), or undefined past the tolerances. */
function heightOff(y, y0, y1) {
    if (y < y0 - FLOOR_TOLERANCE || y > y1 + FLOOR_TOLERANCE_ABOVE)
        return undefined;
    return Math.max(y0 - y, y - y1, 0);
}
/**
 * The floor a point stands on, of `shapes` (one scene's): an outline holding its x/z whose height
 * range holds its y (FLOOR_TOLERANCE below, FLOOR_TOLERANCE_ABOVE above). Several: one whose range
 * holds y exactly wins; among the others the nearest in height; then the smallest outline. 0 = none
 * (the surface).
 */
export function floorOf(x, y, z, shapes) {
    let best;
    for (const { floor, polys } of shapes)
        for (const p of polys) {
            const off = heightOff(y, p.y0, p.y1);
            if (off === undefined || !inside(x, z, p.pts))
                continue;
            const area = polyArea(p.pts);
            if (!best ||
                off < best.off ||
                (off === best.off && (area < best.area || (area === best.area && floor < best.floor))))
                best = { floor, off, area };
        }
    return best?.floor ?? 0;
}
/**
 * The floor of a range whose group box holds (x, z) and whose heights hold y (the same
 * tolerances as outlines). Several: the nearest in height, then the smallest box, then the
 * lowest id. 0 = none.
 */
export function floorOfRanges(x, y, z, ranges) {
    let best;
    for (const r of ranges) {
        const off = heightOff(y, r.y0, r.y1);
        if (off === undefined)
            continue;
        if (x < Math.min(r.x0, r.x1) || x > Math.max(r.x0, r.x1))
            continue;
        if (z < Math.min(r.z0, r.z1) || z > Math.max(r.z0, r.z1))
            continue;
        const area = Math.abs((r.x1 - r.x0) * (r.z1 - r.z0));
        if (!best ||
            off < best.off ||
            (off === best.off && (area < best.area || (area === best.area && r.floor < best.floor))))
            best = { floor: r.floor, off, area };
    }
    return best?.floor ?? 0;
}
/**
 * The index `floorAt` reads, from the map data (only groups and floors are read), the outlines
 * and the height ranges. A floor or range whose group is not in `map.groups` is left out.
 */
export function floorIndex(map, shapes, ranges = []) {
    const groups = new Map(map.groups.map((g) => [g.id, g]));
    const groupOf = new Map(map.floors.map((f) => [f.id, groups.get(f.group)]));
    const index = { scenes: new Map() };
    const sceneOf = (scene) => {
        let s = index.scenes.get(scene);
        if (!s)
            index.scenes.set(scene, (s = { shapes: [], ranges: [] }));
        return s;
    };
    for (const s of shapes) {
        const g = groupOf.get(s.floor);
        if (g)
            sceneOf(g.scene).shapes.push({ floor: s.floor, polys: [...s.polys] });
    }
    for (const r of ranges) {
        const g = groupOf.get(r.floor);
        if (!g || (!g.x0 && !g.z0 && !g.x1 && !g.z1))
            continue;
        sceneOf(g.scene).ranges.push({ ...r, x0: g.x0, z0: g.z0, x1: g.x1, z1: g.z1 });
    }
    return index;
}
/** The floor (MapLayerFloor id) at (x, y, z) of a scene, 0 = the surface or unknown. */
export function floorAt(index, scene, x, y, z) {
    const s = index.scenes.get(scene);
    if (!s)
        return 0;
    return floorOf(x, y, z, s.shapes) || floorOfRanges(x, y, z, s.ranges);
}
