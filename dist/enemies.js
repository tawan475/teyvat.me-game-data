/**
 * The Living Beings archive as an enemy encyclopedia (data/enemies.json):
 * every entry with its category, picture, the stats of its monster at any
 * level, its variants and what the Adventurer Handbook says it drops; names
 * and special names (data/text/enemies-<lang>.json) and the archive text
 * (data/text/enemy-descriptions-<lang>.json) per language.
 *
 *   const { enemies, statsAt } = await loadEnemies()
 *   statsAt(enemies[0].stats!, 90) // { hp: [1P…4P], atk, def, em }
 */
/** The categories in the game's order: monsters, then wildlife. */
export const ENEMY_FACTIONS = [
    'elemental',
    'hilichurl',
    'abyss',
    'fatui',
    'automaton',
    'human',
    'beast',
    'boss',
    'aviary',
    'animal',
    'fish',
    'critter',
];
/** Wildlife categories (no stats). */
export const WILDLIFE = new Set(['aviary', 'animal', 'fish', 'critter']);
/** RES order in `EnemyStats.res`. */
export const RES_ELEMENTS = [
    'pyro',
    'hydro',
    'dendro',
    'electro',
    'anemo',
    'cryo',
    'geo',
    'physical',
];
/** How far above the world's enemies Local Legends fight. */
export const LOCAL_LEGEND_LEVEL_BONUS = 3;
/**
 * The level Local Legends fight at in a World Level (1..n; others clamp): that World Level's
 * monster level (`worldLevels`, WorldLevel's) + 3, so Lv. 103 at World Level 9 (Alioth's figures
 * are exactly each monster's HP there). 0 without the table.
 */
export function localLegendLevel(worldLevel, worldLevels) {
    if (!worldLevels.length)
        return 0;
    const wl = Math.min(Math.max(Math.round(worldLevel) || 1, 1), worldLevels.length);
    return worldLevels[wl - 1] + LOCAL_LEGEND_LEVEL_BONUS;
}
/** Highest level the curves cover. */
export const MAX_ENEMY_LEVEL = 200;
const stats = ([monster, hp, hpCurve, atk, atkCurve, def, defCurve, em, multiplayer, res,]) => ({
    monster,
    hp,
    hpCurve,
    atk,
    atkCurve,
    def,
    defCurve,
    em,
    multiplayer,
    res,
});
/** Decodes enemies.json (what loadEnemies does after loading it). */
export function decodeEnemies(file) {
    const entry = ([id, faction, describe, icon, order, main, variants, drops, abyss, stygian,]) => ({
        id,
        faction,
        describe,
        icon,
        order,
        stats: main ? stats(main) : null,
        variants: variants.map(stats),
        drops,
        abyss: abyss ? stats(abyss) : null,
        stygian: stygian ? stats(stygian) : null,
    });
    const legend = ([id, region, monsters, icons, achievements]) => ({
        id,
        region,
        monsters: monsters.map(stats),
        icons,
        achievements,
    });
    const enemies = file.enemies.map(entry).sort((a, b) => a.order - b.order || a.id - b.id);
    const endgame = (file.endgame ?? []).map(entry);
    const curve = (name, level) => {
        const values = file.curves[name];
        if (!values)
            return 1;
        return values[Math.min(Math.max(Math.round(level), 1), values.length) - 1] ?? 1;
    };
    return {
        enemies,
        byId: new Map([...endgame, ...enemies].map((e) => [e.id, e])),
        legends: (file.legends ?? []).map(legend),
        worldLevels: file.worldLevels ?? [],
        statsAt(s, level) {
            const hp = s.hp * curve(s.hpCurve, level);
            const atk = s.atk * curve(s.atkCurve, level);
            const [hpMp = [], atkMp = []] = file.multiplayer[String(s.multiplayer)] ?? [];
            return {
                hp: [hp, ...[0, 1, 2].map((i) => hp * (1 + (hpMp[i] ?? 0)))],
                atk: [atk, ...[0, 1, 2].map((i) => atk * (1 + (atkMp[i] ?? 0)))],
                def: s.def * curve(s.defCurve, level),
                em: s.em,
            };
        },
    };
}
function once(load) {
    let promise;
    return () => (promise ??= load().catch((error) => {
        promise = undefined;
        throw error;
    }));
}
export const loadEnemies = once(async () => {
    const file = (await import('../data/enemies.json')).default;
    return decodeEnemies(file);
});
const nameFiles = {
    en: () => import('../data/text/enemies-en.json'),
    'zh-CN': () => import('../data/text/enemies-zh-CN.json'),
    'zh-TW': () => import('../data/text/enemies-zh-TW.json'),
    ja: () => import('../data/text/enemies-ja.json'),
    ko: () => import('../data/text/enemies-ko.json'),
    es: () => import('../data/text/enemies-es.json'),
    fr: () => import('../data/text/enemies-fr.json'),
    ru: () => import('../data/text/enemies-ru.json'),
    th: () => import('../data/text/enemies-th.json'),
    vi: () => import('../data/text/enemies-vi.json'),
    de: () => import('../data/text/enemies-de.json'),
    id: () => import('../data/text/enemies-id.json'),
    pt: () => import('../data/text/enemies-pt.json'),
    it: () => import('../data/text/enemies-it.json'),
    tr: () => import('../data/text/enemies-tr.json'),
};
const descriptionFiles = {
    en: () => import('../data/text/enemy-descriptions-en.json'),
    'zh-CN': () => import('../data/text/enemy-descriptions-zh-CN.json'),
    'zh-TW': () => import('../data/text/enemy-descriptions-zh-TW.json'),
    ja: () => import('../data/text/enemy-descriptions-ja.json'),
    ko: () => import('../data/text/enemy-descriptions-ko.json'),
    es: () => import('../data/text/enemy-descriptions-es.json'),
    fr: () => import('../data/text/enemy-descriptions-fr.json'),
    ru: () => import('../data/text/enemy-descriptions-ru.json'),
    th: () => import('../data/text/enemy-descriptions-th.json'),
    vi: () => import('../data/text/enemy-descriptions-vi.json'),
    de: () => import('../data/text/enemy-descriptions-de.json'),
    id: () => import('../data/text/enemy-descriptions-id.json'),
    pt: () => import('../data/text/enemy-descriptions-pt.json'),
    it: () => import('../data/text/enemy-descriptions-it.json'),
    tr: () => import('../data/text/enemy-descriptions-tr.json'),
};
function cached(files) {
    const cache = new Map();
    return (lang) => {
        let found = cache.get(lang);
        if (!found) {
            found = (files[lang] ?? files.en)().then((m) => m.default);
            found.catch(() => cache.delete(lang));
            cache.set(lang, found);
        }
        return found;
    };
}
const names = cached(nameFiles);
const descriptions = cached(descriptionFiles);
/** Entry names in a language, English where it lacks one. */
export async function loadEnemyNames(lang = 'en') {
    const [own, en] = await Promise.all([names(lang), lang === 'en' ? null : names('en')]);
    return {
        name: (id) => own.names[id] ?? en?.names[id] ?? '',
        special: (id) => own.special[id] ?? en?.special[id] ?? [],
        legend: (id) => {
            const [name = '', subtitle = '', description = ''] = own.legends?.[id] ?? en?.legends?.[id] ?? [];
            return { name, subtitle, description };
        },
    };
}
/** An entry's archive text (line breaks, colour spans: read with gameTextLines), English as the fallback. */
export async function loadEnemyDescription(id, lang = 'en') {
    const own = await descriptions(lang);
    if (own[id] !== undefined || lang === 'en')
        return own[id] ?? '';
    return (await descriptions('en'))[id] ?? '';
}
