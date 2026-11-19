/**
 * What the game says a character's talents and constellations, a weapon's
 * passive and an artifact set's bonuses do, by GOOD key, in every language.
 *
 * Like material details (src/material-details.ts) the text comes in
 * DETAIL_SHARDS chunks per language, `data/text/details/<shard>-<lang>.json`;
 * a key's chunk is `detailShard(key)`, so one character, weapon or set loads
 * one small chunk:
 *
 *   const kit = await loadCharacterDetail('HuTao', 'ja')
 *   kit?.talents[1].name // the Elemental Skill
 *   gameTextLines(kit.constellations[0].description)
 *
 * Descriptions keep the game's line breaks and colour spans (read them with
 * `gameTextLines`); names are plain text.
 */
import { DETAIL_FILES } from "./detail-files.js";
import { detailShard } from "./detail-shard.js";
export { DETAIL_SHARDS, detailShard } from "./detail-shard.js";
export { gameTextLines } from "./material-details.js";
const entry = ([name, description]) => ({ name, description });
/** One chunk's entries, decoded. */
export function decodeDetails(file) {
    return {
        characters: new Map(Object.entries(file.characters).map(([key, [talents, constellations, attributes]]) => [
            key,
            {
                talents: talents.map(entry),
                constellations: constellations.map(entry),
                attributes: (attributes ?? []).map((rows) => rows.map(([label, values]) => ({ label, values }))),
            },
        ])),
        weapons: new Map(Object.entries(file.weapons).map(([key, [name, refinements, lore]]) => [
            key,
            { name, refinements, lore: lore ?? '' },
        ])),
        sets: new Map(Object.entries(file.sets).map(([key, [bonuses, lore]]) => [
            key,
            {
                bonuses: bonuses.map(([pieces, description]) => ({ pieces, description })),
                lore: lore ?? ['', '', '', '', ''],
            },
        ])),
    };
}
const chunks = new Map();
function chunk(lang, shard) {
    const id = `${shard}-${lang}`;
    let found = chunks.get(id);
    if (!found) {
        const load = (DETAIL_FILES[lang] ?? DETAIL_FILES.en)[shard];
        found = load().then((module) => decodeDetails(module.default));
        // A failed load (offline) may be retried later.
        found.catch(() => chunks.delete(id));
        chunks.set(id, found);
    }
    return found;
}
async function load(kind, key, lang) {
    const shard = detailShard(key);
    const found = (await chunk(lang, shard))[kind].get(key);
    if (found || lang === 'en')
        return found;
    return (await chunk('en', shard))[kind].get(key);
}
/**
 * A character's talents and constellations in a language (English where the
 * language lacks them); undefined for a key the data doesn't know.
 */
export function loadCharacterDetail(key, lang = 'en') {
    return load('characters', key, lang);
}
/** A weapon's passive in a language; undefined for a weapon without one. */
export function loadWeaponDetail(key, lang = 'en') {
    return load('weapons', key, lang);
}
/** An artifact set's bonuses (fewest pieces first) and its pieces' lore in a language. */
export function loadSetDetail(key, lang = 'en') {
    return load('sets', key, lang);
}
/** A talent attribute's value at a level (1-15; clamped), whether it varies or not. */
export function attributeAt(attribute, level) {
    const { values } = attribute;
    return values[Math.min(Math.max(level, 1), values.length) - 1] ?? values[0] ?? '';
}
