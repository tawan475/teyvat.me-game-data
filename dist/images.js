/**
 * Image names for characters, weapons, artifacts and a few items, from the
 * game data (data/images.json). Imported
 * statically (about 12 KB gzipped) so the app resolves an image
 * synchronously; everything else in this package loads lazily. Where the
 * images are served from is the app's business (apps/tracker/src/lib/assets.ts).
 */
import data from '../data/images.json';
const file = data;
const own = (record, key) => Object.hasOwn(record, key) ? record[key] : undefined;
const characters = new Map();
/** Image names for a GOOD character key (one per Traveler element: `TravelerAnemo`…). */
export function characterImages(key) {
    let found = characters.get(key);
    if (found)
        return found;
    const row = own(file.characters, key);
    if (!row)
        return undefined;
    const [icon, namecard, attack, skill, burst, constellations, gacha = '', side = ''] = row;
    found = { icon, namecard, attack, skill, burst, constellations, gacha, side };
    characters.set(key, found);
    return found;
}
/** The Traveler twin's portrait. */
export function travelerIcon(gender) {
    return file.traveler[gender];
}
/** The Traveler twin's wish splash art and side icon. */
export function travelerArt(gender) {
    const [gacha = '', side = ''] = file.travelerArt?.[gender] ?? [];
    return { gacha, side };
}
/**
 * An element's icon: the one the game puts beside the element's name in text
 * (`UI_Buff_Element02_*`, in the element's colours with a dark rim).
 */
export function elementImage(element) {
    return file.elements?.[element];
}
/** [icon, ascended icon] for a GOOD weapon key. */
export function weaponImages(key) {
    return own(file.weapons, key);
}
const SLOTS = file.columns.artifacts;
/**
 * Piece icon of an artifact set's slot ('' when the set has no such piece).
 * The piece's name: `loadArtifactNames()` (`@gdt/game-data`).
 */
export function artifactImage(setKey, slot) {
    const icons = own(file.artifacts, setKey);
    return icons && icons[SLOTS.indexOf(slot)];
}
/** Any piece of the set (flower first), for set-level badges. */
export function artifactSetImage(setKey) {
    return own(file.artifacts, setKey)?.find(Boolean);
}
/** Icon of the few items the app shows without the material index (Mora, Primogem…). */
export function itemImage(key) {
    return own(file.items, key);
}
/** Every image name in data/images.json (for the coverage check). */
export function allImageNames() {
    const names = new Set(Object.values(file.traveler));
    for (const [icon, namecard, attack, skill, burst, constellations, gacha, side] of Object.values(file.characters)) {
        for (const name of [icon, namecard, attack, skill, burst, ...constellations, gacha, side])
            if (name)
                names.add(name);
    }
    for (const pair of Object.values(file.travelerArt ?? {}))
        for (const name of pair)
            if (name)
                names.add(name);
    for (const name of Object.values(file.elements ?? {}))
        names.add(name);
    for (const pair of Object.values(file.weapons))
        for (const name of pair)
            names.add(name);
    for (const icons of Object.values(file.artifacts))
        for (const name of icons)
            if (name)
                names.add(name);
    for (const name of Object.values(file.items))
        names.add(name);
    return names;
}
