/**
 * The in-game Inventory (data/bag.json): its tabs
 * in the game's order, which tab holds each material, and the game's
 * default order within a tab.
 *
 * ```ts
 * import { loadBag } from '@gdt/game-data/bag'
 * const bag = await loadBag() // loads bag.json and the material index
 * bag.tabs.map((t) => t.name) // ['Weapons', 'Artifacts', 'Character Development Items', 'Food', …]
 * bag.tab('HerosWit') // 'development'
 * keys.sort(bag.order) // as the game lists them
 * ```
 *
 * `weaponBagOrder` sorts GOOD weapons like the Weapons tab, synchronously
 * (from the catalog).
 */
import { weaponInfo } from "./catalog.js";
import { entryId } from "./icons.js";
const own = (record, key) => Object.hasOwn(record, key) ? record[key] : undefined;
const SLOT_ORDER = ['flower', 'plume', 'sands', 'goblet', 'circlet'];
/** Builds the lookups from the two files (what loadBag does after loading them). */
export function decodeBag(file, index) {
    const position = new Map();
    let next = 0;
    file.tabs.forEach(([, , , ids], tab) => {
        for (const id of ids)
            position.set(id, [tab, next++]);
    });
    const NONE = next;
    const UNKNOWN = Number.MAX_SAFE_INTEGER;
    /** [tab, order]; null: in no tab; undefined: not a key of the index. */
    const placeOf = (key) => {
        const entry = own(index.materials, key);
        return entry === undefined ? undefined : (position.get(entryId(entry)) ?? null);
    };
    const tabs = file.tabs.map(([key, page, name, ids]) => ({ key, page, name, size: ids.length }));
    const sortKey = (key) => {
        const place = placeOf(key);
        return place === undefined ? UNKNOWN : place === null ? NONE : place[1];
    };
    const order = (a, b) => sortKey(a) - sortKey(b) || (a < b ? -1 : a > b ? 1 : 0);
    const tab = (key) => {
        const place = placeOf(key);
        return place === undefined ? undefined : place === null ? null : file.tabs[place[0]][0];
    };
    const set = (x) => own(file.artifactSets, x.setKey) ?? 0;
    return {
        tabs,
        materialTabs: tabs.filter((t) => t.size > 0),
        tab,
        sortKey,
        order,
        keysIn: (key, keys) => [...keys].filter((k) => tab(k) === key).sort(order),
        artifactOrder: (a, b) => b.rarity - a.rarity ||
            b.level - a.level ||
            set(b) - set(a) ||
            SLOT_ORDER.indexOf(a.slotKey) - SLOT_ORDER.indexOf(b.slotKey),
    };
}
let loading;
/** Loads bag.json and the material index (each its own chunk), once. */
export function loadBag() {
    return (loading ??= Promise.all([import('../data/bag.json'), import('../data/materials.json')])
        .then(([bag, index]) => decodeBag(bag.default, index.default))
        .catch((error) => {
        loading = undefined;
        throw error;
    }));
}
/**
 * The Weapons tab's default sort ("Quality", descending): rarity, then level,
 * then refinement, then the newest weapon first (higher item id, from the
 * catalog). Rarity and level are the game's sort; the tie-breaks follow a
 * 7.1 screenshot (the newest 5-star at level 90 first). Unknown keys last.
 */
export function weaponBagOrder(a, b) {
    const info = (w) => weaponInfo(w.key);
    return ((info(b)?.rarity ?? 0) - (info(a)?.rarity ?? 0) ||
        b.level - a.level ||
        (b.refinement ?? 0) - (a.refinement ?? 0) ||
        (info(b)?.id ?? 0) - (info(a)?.id ?? 0));
}
