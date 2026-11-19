/**
 * Rarity, element, weapon type and region per GOOD key (data/catalog.json, compiled
 * from the planner tables by `pnpm build`). Imported statically (about 3 KB
 * gzipped) so an app can sort and colour a roster synchronously; a key the
 * data doesn't know (a character released after this data) gives undefined.
 */
import data from '../data/catalog.json';
const file = data;
const own = (record, key) => Object.hasOwn(record, key) ? record[key] : undefined;
export function characterInfo(key) {
    const row = own(file.characters, key);
    return row && { rarity: row[0], element: row[1] || null, weapon: row[2], region: row[3] || null };
}
export function weaponInfo(key) {
    const row = own(file.weapons, key);
    return row && { rarity: row[0], type: row[1], id: row[2], maxLevel: row[3] };
}
/** Every character key the data knows, sorted (the per-element Traveler keys and plain `Traveler`). */
export const CHARACTER_KEYS = Object.keys(file.characters);
/** Every weapon key the data knows, sorted. */
export const WEAPON_KEYS = Object.keys(file.weapons);
