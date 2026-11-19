/**
 * The in-game character panel, computed from GOOD data (data/stats.json): what the Attributes screen shows for a
 * character with a weapon and artifacts, without team buffs, resonance or
 * conditional effects (like Enka's cards). Imported statically.
 *
 * ```ts
 * import { computeStats } from '@gdt/game-data/stats'
 * computeStats(
 *   { key: 'HuTao', level: 90, ascension: 6 },
 *   { key: 'StaffOfHoma', level: 90, ascension: 6, refinement: 1 },
 *   artifacts, // GOOD artifacts equipped by the character
 * ) // { hp: 18663, atk: 715, critDmg: 154.6, elementalDmg: { pyro: 0, … }, … }
 * ```
 *
 * The formula (https://genshin-impact.fandom.com/wiki/Character/Level_Scaling?oldid=2061969):
 * base HP/ATK/DEF = value at level 1 x the curve's multiplier at the level +
 * what the ascension phase adds (the weapon's base ATK, grown the same way,
 * adds to the character's); HP = base x (1 + HP%) + flat HP, and so for ATK
 * and DEF; everything else adds up. The panel rounds for display: whole
 * numbers for HP, ATK, DEF and Elemental Mastery, one decimal for
 * percentages.
 *
 * GOOD substats are displayed values (CRIT Rate 3.9 for 0.0389…):
 * `exactSubstat` finds the rolls that display as that value, so totals add
 * up like the game's instead of adding rounding errors.
 */
import data from '../data/stats.json';
const file = data;
const own = (record, key) => Object.hasOwn(record, key) ? record[key] : undefined;
export const ELEMENT_KEYS = [
    'anemo',
    'geo',
    'electro',
    'dendro',
    'hydro',
    'pyro',
    'cryo',
];
const PERCENT = /_$/;
/** Whether a stat key is a percentage (GOOD's trailing underscore). */
export const isPercentStat = (key) => PERCENT.test(key);
/** A stat as the panel displays it: game value -> whole number, or percent with one decimal. */
export function displayStat(key, value) {
    return isPercentStat(key) ? Math.round(value * 1000 + 1e-7) / 10 : Math.round(value + 1e-7);
}
const add = (into, stats, times = 1) => {
    for (const [key, value] of Object.entries(stats))
        into[key] = (into[key] ?? 0) + value * times;
};
const curve = (name, level) => {
    const values = own(file.curves, name);
    if (!values)
        throw new Error(`Unknown growth curve ${name}`);
    return values[Math.min(Math.max(level, 1), values.length) - 1];
};
const phase = (table, ascension) => {
    const phases = own(file.ascensions, table) ?? [];
    return phases[Math.min(Math.max(ascension, 0), phases.length - 1)] ?? {};
};
/** The stats row of a character key; plain `Traveler` (no element yet) reads like any Traveler. */
function characterRow(key) {
    const row = own(file.characters, key);
    if (row || key !== 'Traveler')
        return row;
    const traveler = Object.keys(file.characters).find((k) => k.startsWith('Traveler'));
    return traveler ? file.characters[traveler] : undefined;
}
/** Whether the data knows a character's stats. */
export const hasCharacterStats = (key) => characterRow(key) !== undefined;
/** Whether the data knows a weapon's stats. */
export const hasWeaponStats = (key) => own(file.weapons, key) !== undefined;
/**
 * A character's own stats at a level and ascension: `baseHp`, `baseAtk`,
 * `baseDef`, the base CRIT and Energy Recharge, and the ascension stat.
 */
export function characterStats({ key, level, ascension }) {
    const row = characterRow(key);
    if (!row)
        throw new Error(`No stats for character ${key}`);
    const [hp, atk, def, [hpCurve, atkCurve, defCurve], table, base] = row;
    const stats = {
        baseHp: hp * curve(hpCurve, level),
        baseAtk: atk * curve(atkCurve, level),
        baseDef: def * curve(defCurve, level),
    };
    add(stats, base);
    add(stats, phase(table, ascension));
    return stats;
}
/**
 * A weapon's own stats at a level and ascension, as its in-game page lists
 * them: `baseAtk` and its substat (none on 1-2★), without the passive's.
 */
export function weaponBaseStats({ key, level, ascension, }) {
    const row = own(file.weapons, key);
    if (!row)
        throw new Error(`No stats for weapon ${key}`);
    const [main, sub, table] = row;
    const stats = {};
    for (const stat of [main, sub])
        if (stat)
            add(stats, { [stat[0]]: stat[1] * curve(stat[2], level) });
    add(stats, phase(table, ascension));
    return stats;
}
/** A weapon's stats at a level, ascension and refinement: `baseAtk`, its substat, its passive's stats. */
export function weaponStats({ key, level, ascension, refinement }) {
    const row = own(file.weapons, key);
    if (!row)
        throw new Error(`No stats for weapon ${key}`);
    const passive = row[3];
    const stats = weaponBaseStats({ key, level, ascension });
    const refinements = passive ? (own(file.refinements, passive) ?? []) : [];
    const rank = refinements[Math.min(Math.max(refinement, 1), refinements.length) - 1];
    if (rank)
        add(stats, rank);
    return stats;
}
/** An artifact main stat's game value at a rarity and level (undefined when it can't roll there). */
export function artifactMainStat(rarity, level, key) {
    return own(own(file.artifacts.main, String(rarity)) ?? {}, key)?.[level];
}
/** What one roll of a substat adds at a rarity, lowest first (game values). */
export function substatRolls(rarity, key) {
    return own(own(file.artifacts.sub, String(rarity)) ?? {}, key) ?? [];
}
/** Most rolls a substat can have: the initial one and one per upgrade (+4, +8, …). */
const MAX_ROLLS = 6;
const sumsCache = new Map();
/** Every sum of 1-6 rolls, by roll count (index = rolls - 1). */
function rollSums(rarity, key) {
    const id = `${rarity}:${key}`;
    let sums = sumsCache.get(id);
    if (sums)
        return sums;
    const rolls = substatRolls(rarity, key);
    sums = [];
    let previous = [0];
    for (let count = 1; count <= MAX_ROLLS && rolls.length; count++) {
        const next = new Set();
        for (const sum of previous)
            for (const roll of rolls)
                next.add(Number((sum + roll).toFixed(8)));
        previous = [...next];
        sums.push(previous);
    }
    sumsCache.set(id, sums);
    return sums;
}
/**
 * The game value of a GOOD substat (a displayed value: 3.9 for CRIT Rate
 * 3.89%, 538 for HP 537.75): the fewest rolls whose sum displays as that
 * value (the one closest to it when several do). Values that no roll sum
 * displays as (another exporter's exact value) are taken as they are.
 */
export function exactSubstat(rarity, key, value) {
    const plain = isPercentStat(key) ? value / 100 : value;
    for (const sums of rollSums(rarity, key)) {
        let best;
        for (const sum of sums) {
            if (displayStat(key, sum) !== value)
                continue;
            if (best === undefined || Math.abs(sum - plain) < Math.abs(best - plain))
                best = sum;
        }
        if (best !== undefined)
            return best;
    }
    return plain;
}
/** The stats of one artifact: its main stat and substats (game values). */
export function artifactStats(artifact) {
    const stats = {};
    const main = artifactMainStat(artifact.rarity, artifact.level, artifact.mainStatKey);
    if (main !== undefined)
        stats[artifact.mainStatKey] = main;
    for (const { key, value } of artifact.substats) {
        if (!key)
            continue;
        stats[key] = (stats[key] ?? 0) + exactSubstat(artifact.rarity, key, value);
    }
    return stats;
}
/** The stats the equipped artifacts' set bonuses add (2-piece ATK% and the like). */
export function setBonusStats(artifacts) {
    const counts = new Map();
    for (const { setKey } of artifacts)
        counts.set(setKey, (counts.get(setKey) ?? 0) + 1);
    const stats = {};
    for (const [setKey, count] of counts) {
        for (const [pieces, bonus] of own(file.artifacts.sets, setKey) ?? []) {
            if (count >= pieces)
                add(stats, bonus);
        }
    }
    return stats;
}
/** Every stat summed (game values; `baseHp`… hold the bases), before the panel's HP/ATK/DEF formula. */
export function statTotals(character, weapon, artifacts = []) {
    const stats = characterStats(character);
    if (weapon)
        add(stats, weaponStats(weapon));
    for (const artifact of artifacts)
        add(stats, artifactStats(artifact));
    add(stats, setBonusStats(artifacts));
    return stats;
}
/** The panel's HP, ATK and DEF and every other stat from summed stats (game values, unrounded). */
export function panelValues(stats) {
    const get = (key) => stats[key] ?? 0;
    const out = { ...stats };
    for (const [stat, base] of [
        ['hp', 'baseHp'],
        ['atk', 'baseAtk'],
        ['def', 'baseDef'],
    ]) {
        out[stat] = get(base) * (1 + get(`${stat}_`)) + get(stat);
        delete out[`${stat}_`];
    }
    return out;
}
const PANEL_KEYS = new Set([
    'baseHp',
    'baseAtk',
    'baseDef',
    'hp',
    'atk',
    'def',
    'eleMas',
    'critRate_',
    'critDMG_',
    'enerRech_',
    'heal_',
    'physical_dmg_',
    ...ELEMENT_KEYS.map((e) => `${e}_dmg_`),
]);
/**
 * The Attributes screen for a character with a weapon (null: none) and its
 * artifacts (GOOD's; any number), as the game displays it.
 */
export function computeStats(character, weapon, artifacts = []) {
    const values = panelValues(statTotals(character, weapon, artifacts));
    const shown = (key) => displayStat(key, values[key] ?? 0);
    const other = {};
    for (const [key, value] of Object.entries(values)) {
        if (!PANEL_KEYS.has(key))
            other[key] = displayStat(key, value);
    }
    return {
        hp: shown('hp'),
        atk: shown('atk'),
        def: shown('def'),
        em: shown('eleMas'),
        critRate: shown('critRate_'),
        critDmg: shown('critDMG_'),
        er: shown('enerRech_'),
        elementalDmg: Object.fromEntries(ELEMENT_KEYS.map((element) => [element, shown(`${element}_dmg_`)])),
        physicalDmg: shown('physical_dmg_'),
        healing: shown('heal_'),
        base: { hp: shown('baseHp'), atk: shown('baseAtk'), def: shown('baseDef') },
        other,
    };
}
