/**
 * Genshin Impact game data, compiled from the game's own tables. Each loader dynamic-imports its JSON, so
 * a bundler (Vite, esbuild…) emits every file as its own chunk that loads
 * only when a page needs it; loaders cache their result and can be called
 * freely. Subpath modules (`@gdt/game-data/<name>`) hold the planner math,
 * drop rates, farming sources (who and where), image names and URLs, the
 * catalog and GOOD keys.
 *
 * Text loaders take a language (any of LANGUAGES: `en`, `zh-CN`, `zh-TW`,
 * `ja`, `ko`, …; English by default), each language its own chunk. Another
 * language's file holds the same ids and keys as the English one, less what
 * the game has no text for in that language: where its lookup answers
 * undefined, read the English one
 * (`loadGameNames` does that for the game names). A value that is no
 * Language reads English.
 */
import meta from '../data/meta.json';
import { entryIcon, entryId, indexColumn } from "./icons.js";
import { isLanguage } from "./language.js";
export { isLanguage, LANGUAGES } from "./language.js";
export { entryIcon, entryId, indexKeys } from "./icons.js";
/** Game version and dump commit the data was compiled from (and, in a release, its version). */
export const GAME_DATA = meta;
/** The language itself, or English for a value that is no Language (a JS caller, an old setting). */
const known = (lang) => (isLanguage(lang) ? lang : 'en');
/** Caches a loader's promise; a failed load is forgotten so the next call retries. */
function once(load) {
    let promise;
    return () => (promise ??= load().catch((error) => {
        promise = undefined;
        throw error;
    }));
}
export const loadAchievements = once(async () => {
    const [a, g] = await Promise.all([
        import('../data/achievements.json'),
        import('../data/achievement-goals.json'),
    ]);
    const file = a.default;
    const goalsFile = g.default;
    const achievements = file.rows.map(([id, goal, order, hidden, prevStage, primogems, progress, version, disused]) => ({
        id,
        goal,
        order,
        hidden: hidden === 1,
        prevStage,
        primogems,
        progress,
        version,
        disused: disused === 1,
    }));
    const goals = goalsFile.rows
        .map(([id, order, icon]) => ({ id, order, icon }))
        .sort((x, y) => x.order - y.order);
    return {
        achievements,
        byId: new Map(achievements.map((x) => [x.id, x])),
        goals,
        goalById: new Map(goals.map((x) => [x.id, x])),
    };
});
const textFiles = {
    en: () => import('../data/text/en.json'),
    'zh-CN': () => import('../data/text/zh-CN.json'),
    'zh-TW': () => import('../data/text/zh-TW.json'),
    ja: () => import('../data/text/ja.json'),
    ko: () => import('../data/text/ko.json'),
    es: () => import('../data/text/es.json'),
    fr: () => import('../data/text/fr.json'),
    ru: () => import('../data/text/ru.json'),
    th: () => import('../data/text/th.json'),
    vi: () => import('../data/text/vi.json'),
    de: () => import('../data/text/de.json'),
    id: () => import('../data/text/id.json'),
    pt: () => import('../data/text/pt.json'),
    it: () => import('../data/text/it.json'),
    tr: () => import('../data/text/tr.json'),
};
const textLoaders = Object.fromEntries(Object.entries(textFiles).map(([lang, load]) => [
    lang,
    once(async () => {
        const file = (await load()).default;
        return {
            achievements: new Map(Object.entries(file.achievements).map(([id, [title, description]]) => [
                Number(id),
                { title, description },
            ])),
            goals: new Map(Object.entries(file.goals).map(([id, name]) => [Number(id), name])),
        };
    }),
]));
/** Achievement titles/descriptions and category names (text/<lang>.json, its own chunk). */
export function achievementText(lang = 'en') {
    return textLoaders[known(lang)]();
}
/** Decodes anecdotes.json (what loadAnecdotes does after loading it). */
export function decodeAnecdotes(file) {
    const anecdotes = file.anecdotes.map(([id, area, npc, series, hidden, variantOf, prerequisite, repeatable, version]) => ({
        id,
        area,
        npc,
        series,
        hidden: hidden === 1,
        variantOf,
        prerequisite,
        repeatable: repeatable === 1,
        version,
    }));
    const byId = new Map(anecdotes.map((a) => [a.id, a]));
    const npcs = file.npcs
        .map(([id, order]) => ({ id, order }))
        .sort((a, b) => a.order - b.order || a.id - b.id);
    return {
        anecdotes,
        byId,
        counted: anecdotes.filter((a) => !a.variantOf),
        baseOf: (id) => byId.get(id)?.variantOf || id,
        areas: file.areas
            .map(([id, order]) => ({ id, order }))
            .sort((a, b) => a.order - b.order),
        npcs,
        npcById: new Map(npcs.map((n) => [n.id, n])),
        constants: { ...file.constants },
    };
}
export const loadAnecdotes = once(async () => {
    const file = (await import('../data/anecdotes.json')).default;
    return decodeAnecdotes(file);
});
/** Builds the maps from a text file (what anecdoteText does). */
export function decodeAnecdoteText(file) {
    const byId = (record) => new Map(Object.entries(record).map(([id, name]) => [Number(id), name]));
    return {
        anecdotes: new Map(Object.entries(file.anecdotes).map(([id, [title, summary, hint]]) => [
            Number(id),
            { title, summary, hint },
        ])),
        areas: byId(file.areas),
        npcs: byId(file.npcs),
    };
}
const anecdoteTextFiles = {
    en: () => import('../data/text/anecdotes-en.json'),
    'zh-CN': () => import('../data/text/anecdotes-zh-CN.json'),
    'zh-TW': () => import('../data/text/anecdotes-zh-TW.json'),
    ja: () => import('../data/text/anecdotes-ja.json'),
    ko: () => import('../data/text/anecdotes-ko.json'),
    es: () => import('../data/text/anecdotes-es.json'),
    fr: () => import('../data/text/anecdotes-fr.json'),
    ru: () => import('../data/text/anecdotes-ru.json'),
    th: () => import('../data/text/anecdotes-th.json'),
    vi: () => import('../data/text/anecdotes-vi.json'),
    de: () => import('../data/text/anecdotes-de.json'),
    id: () => import('../data/text/anecdotes-id.json'),
    pt: () => import('../data/text/anecdotes-pt.json'),
    it: () => import('../data/text/anecdotes-it.json'),
    tr: () => import('../data/text/anecdotes-tr.json'),
};
const anecdoteTextLoaders = Object.fromEntries(Object.entries(anecdoteTextFiles).map(([lang, load]) => [
    lang,
    once(async () => decodeAnecdoteText((await load()).default)),
]));
/** Anecdote titles, summaries and hints, area and NPC names (text/anecdotes-<lang>.json, its own chunk). */
export function anecdoteText(lang = 'en') {
    return anecdoteTextLoaders[known(lang)]();
}
export const loadPlanner = once(async () => {
    const file = (await import('../data/planner.json')).default;
    return decodePlanner(file);
});
/** Exported for tests; the app uses loadPlanner. */
export function decodePlanner(file) {
    const materials = new Map();
    for (const [id, key, name, rarity, kind, icon] of file.materials) {
        materials.set(id, { id, key, name, rarity, kind, icon, family: null, tier: 0 });
    }
    const material = (id) => {
        const found = materials.get(id);
        if (!found)
            throw new Error(`planner.json: unknown material ${id}`);
        return found;
    };
    const families = file.families.map(([key, kind, members, craftMora, domain, weekdays]) => {
        const family = { key, kind, members: [], craftMora, domain, weekdays };
        members.forEach((id, index) => {
            const m = material(id);
            m.family = family;
            m.tier = index + 1;
            family.members.push(m);
        });
        return family;
    });
    const items = (costs) => costs.map(([id, count]) => ({ material: material(id), count }));
    const promoteAR = file.promoteAR ?? { character: [], weapon: [] };
    const ascensions = new Map(Object.entries(file.ascensions).map(([key, phases]) => {
        const ar = key.startsWith('w') ? promoteAR.weapon : promoteAR.character;
        return [
            key,
            phases.map(([cap, mora, costs], phase) => ({
                cap,
                mora,
                items: items(costs),
                ar: ar[phase] ?? 0,
            })),
        ];
    }));
    const talents = new Map(Object.entries(file.talents).map(([key, levels]) => [
        key,
        levels.map(([mora, costs]) => ({ mora, items: items(costs) })),
    ]));
    const table = (tables, key) => {
        const found = tables.get(key);
        if (!found)
            throw new Error(`planner.json: unknown table ${key}`);
        return found;
    };
    const characters = new Map();
    for (const [key, id, rarity, element, weapon, asc, normal, skill, burst, c3, c5,] of file.characters) {
        characters.set(key, {
            key,
            id,
            rarity,
            element: element || null,
            weapon,
            ascension: table(ascensions, asc),
            talents: {
                normal: table(talents, normal),
                skill: table(talents, skill),
                burst: table(talents, burst),
            },
            constellation: { c3: c3 || null, c5: c5 || null },
        });
    }
    const weapons = new Map();
    for (const [key, id, rarity, type, asc] of file.weapons) {
        const ascension = table(ascensions, asc);
        weapons.set(key, { key, id, rarity, type, ascension, maxLevel: ascension.at(-1)?.cap ?? 0 });
    }
    const expItems = (list) => list.map(([id, exp]) => ({ material: material(id), exp }));
    const familyByKey = new Map(families.map((f) => [f.key, f]));
    const domains = (file.domains ?? []).map(([entry, kind, name, keys, tiers]) => ({
        entry,
        kind,
        name,
        families: keys.map((key) => {
            const family = familyByKey.get(key);
            if (!family)
                throw new Error(`planner.json: domain ${entry} names unknown family ${key}`);
            return family;
        }),
        tiers: tiers.map(([ar, resin, mora, preview], i) => ({
            tier: i + 1,
            ar,
            resin,
            mora,
            preview,
        })),
    }));
    const weeklyBosses = (file.weeklyBosses ?? []).map(([ids, solvent, name, tiers]) => ({
        key: material(ids[0]).key,
        name,
        items: ids.map(material),
        solvent,
        tiers: tiers.map(([ar, level]) => ({ ar, level })),
    }));
    const resin = file.resin ?? { original: '', items: [], condensed: ['', 0], leyLine: 0 };
    const passives = file.passives ?? { ascensionMora: [], crafting: [] };
    return {
        levelCap: file.levelCap,
        mora: material(file.mora),
        moraPerExp: file.moraPerExp,
        characterExp: file.characterExp,
        weaponExp: file.weaponExp,
        artifactExp: file.artifactExp ?? [],
        friendshipExp: file.friendshipExp ?? [],
        expItems: {
            character: expItems(file.expItems.character),
            weapon: expItems(file.expItems.weapon),
        },
        materials,
        materialsByKey: new Map([...materials.values()].map((m) => [m.key, m])),
        families,
        characters,
        weapons,
        talentAscension: file.talentAscension ?? [],
        domains,
        domainOf: new Map(domains.flatMap((d) => d.families.map((f) => [f.key, d]))),
        weeklyBosses,
        weeklyBossOf: new Map(weeklyBosses.flatMap((b) => b.items.map((m) => [m.key, b]))),
        unfarmable: new Set(file.unfarmable ?? []),
        billets: (file.billets ?? []).map(([ids, solvent]) => ({ items: ids, solvent })),
        items: file.items ?? { dreamSolvent: '', dustOfAzoth: '' },
        azoth: { dust: file.azoth?.dust ?? [], families: new Set(file.azoth?.families ?? []) },
        forge: (file.forge ?? []).map(([ore, input, count, mora, seconds]) => ({
            ore,
            input,
            count,
            mora,
            seconds,
        })),
        weaponBaseExp: file.weaponBaseExp ?? [],
        resin: {
            original: resin.original,
            items: resin.items.map(([key, amount]) => ({ key, resin: amount })),
            condensed: { key: resin.condensed[0], max: resin.condensed[1] },
            leyLine: resin.leyLine,
        },
        passives: {
            ascensionMora: passives.ascensionMora.map(([character, types, saved]) => ({
                character,
                types,
                saved,
            })),
            crafting: passives.crafting.map(([character, kind, effect, chance, share]) => ({
                character,
                kind,
                effect,
                chance,
                share,
            })),
        },
    };
}
/** Decodes materials.json (what loadMaterialIndex does after loading it). */
export function decodeMaterialIndex(file) {
    const entries = file.materials;
    const entry = (key) => (Object.hasOwn(entries, key) ? entries[key] : undefined);
    let rarities;
    return {
        size: Object.keys(entries).length,
        has: (key) => entry(key) !== undefined,
        id: (key) => {
            const e = entry(key);
            return e === undefined ? undefined : entryId(e);
        },
        icon: (key) => {
            const e = entry(key);
            return e === undefined ? undefined : entryIcon(e);
        },
        rarity: (key) => {
            rarities ??= indexColumn(entries, file.rarity);
            const rarity = Number(rarities.get(key));
            return rarity >= 1 ? rarity : undefined;
        },
    };
}
export const loadMaterialIndex = once(async () => {
    const file = (await import('../data/materials.json')).default;
    return decodeMaterialIndex(file);
});
/** Builds the lookup from materials.json and a names file (what loadMaterialNames does). */
export function decodeMaterialNames(index, text) {
    const names = indexColumn(index.materials, text.names);
    for (const [key, name] of names)
        if (!name)
            names.delete(key);
    return { size: names.size, name: (key) => names.get(key) };
}
const materialTextFiles = {
    en: () => import('../data/text/materials-en.json'),
    'zh-CN': () => import('../data/text/materials-zh-CN.json'),
    'zh-TW': () => import('../data/text/materials-zh-TW.json'),
    ja: () => import('../data/text/materials-ja.json'),
    ko: () => import('../data/text/materials-ko.json'),
    es: () => import('../data/text/materials-es.json'),
    fr: () => import('../data/text/materials-fr.json'),
    ru: () => import('../data/text/materials-ru.json'),
    th: () => import('../data/text/materials-th.json'),
    vi: () => import('../data/text/materials-vi.json'),
    de: () => import('../data/text/materials-de.json'),
    id: () => import('../data/text/materials-id.json'),
    pt: () => import('../data/text/materials-pt.json'),
    it: () => import('../data/text/materials-it.json'),
    tr: () => import('../data/text/materials-tr.json'),
};
const materialNameLoaders = Object.fromEntries(Object.entries(materialTextFiles).map(([lang, load]) => [
    lang,
    once(async () => {
        const [index, text] = await Promise.all([import('../data/materials.json'), load()]);
        return decodeMaterialNames(index.default, text.default);
    }),
]));
/**
 * The name of every material index key (data/text/materials-<lang>.json, its
 * own chunk, plus materials.json for the key order). Separate from
 * loadMaterialIndex so pages that only need ids and icons don't load names.
 */
export function loadMaterialNames(lang = 'en') {
    return materialNameLoaders[known(lang)]();
}
/** Builds the lookup from a names file (what loadArtifactNames does). */
export function decodeArtifactNames(file) {
    const pieces = file.pieces;
    const slots = file.columns.pieces;
    return {
        size: Object.keys(pieces).length,
        name: (setKey, slot) => {
            const names = Object.hasOwn(pieces, setKey) ? pieces[setKey] : undefined;
            return names?.[slots.indexOf(slot)] || undefined;
        },
    };
}
const artifactTextFiles = {
    en: () => import('../data/text/artifacts-en.json'),
    'zh-CN': () => import('../data/text/artifacts-zh-CN.json'),
    'zh-TW': () => import('../data/text/artifacts-zh-TW.json'),
    ja: () => import('../data/text/artifacts-ja.json'),
    ko: () => import('../data/text/artifacts-ko.json'),
    es: () => import('../data/text/artifacts-es.json'),
    fr: () => import('../data/text/artifacts-fr.json'),
    ru: () => import('../data/text/artifacts-ru.json'),
    th: () => import('../data/text/artifacts-th.json'),
    vi: () => import('../data/text/artifacts-vi.json'),
    de: () => import('../data/text/artifacts-de.json'),
    id: () => import('../data/text/artifacts-id.json'),
    pt: () => import('../data/text/artifacts-pt.json'),
    it: () => import('../data/text/artifacts-it.json'),
    tr: () => import('../data/text/artifacts-tr.json'),
};
const artifactNameLoaders = Object.fromEntries(Object.entries(artifactTextFiles).map(([lang, load]) => [
    lang,
    once(async () => decodeArtifactNames((await load()).default)),
]));
/**
 * The name of every artifact piece by GOOD set key and slot
 * (data/text/artifacts-<lang>.json, its own chunk).
 */
export function loadArtifactNames(lang = 'en') {
    return artifactNameLoaders[known(lang)]();
}
const namesFiles = {
    en: () => import('../data/text/names-en.json'),
    'zh-CN': () => import('../data/text/names-zh-CN.json'),
    'zh-TW': () => import('../data/text/names-zh-TW.json'),
    ja: () => import('../data/text/names-ja.json'),
    ko: () => import('../data/text/names-ko.json'),
    es: () => import('../data/text/names-es.json'),
    fr: () => import('../data/text/names-fr.json'),
    ru: () => import('../data/text/names-ru.json'),
    th: () => import('../data/text/names-th.json'),
    vi: () => import('../data/text/names-vi.json'),
    de: () => import('../data/text/names-de.json'),
    id: () => import('../data/text/names-id.json'),
    pt: () => import('../data/text/names-pt.json'),
    it: () => import('../data/text/names-it.json'),
    tr: () => import('../data/text/names-tr.json'),
};
const namesLoaders = Object.fromEntries(Object.entries(namesFiles).map(([lang, load]) => [
    lang,
    once(async () => (await load()).default),
]));
/**
 * Game names in one language as compiled (data/text/names-<lang>.json, its
 * own chunk): characters, weapons, artifact sets, stats, elements, weapon
 * types, Inventory tabs, regions, normal bosses, enemy groups, monsters,
 * local specialty areas and hints, artifact and material domains, weekly
 * bosses (NamesFile says what each section is keyed by). A translated file
 * lacks the few names the game has no text for: `loadGameNames` falls back to
 * English for those.
 */
export function loadNames(lang = 'en') {
    return namesLoaders[known(lang)]();
}
const lookUp = (file, section, key) => {
    const names = file?.[section];
    const k = String(key);
    return names && Object.hasOwn(names, k) ? names[k] || undefined : undefined;
};
/**
 * Builds the lookup from a language's names file and, for a language other
 * than English, the English one to fall back on (what loadGameNames does).
 */
export function decodeNames(file, lang = 'en', english) {
    const fallback = lang === 'en' ? undefined : english;
    return {
        lang,
        name: (section, key) => lookUp(file, section, key) ?? lookUp(fallback, section, key),
        has: (section, key) => lookUp(file, section, key) !== undefined,
    };
}
/**
 * Game names in `lang` with English where it has none: loads
 * text/names-<lang>.json and, for any other language, text/names-en.json too.
 */
export function loadGameNames(lang = 'en') {
    return gameNameLoaders[known(lang)]();
}
const gameNameLoaders = Object.fromEntries(Object.keys(namesFiles).map((key) => {
    const lang = key;
    return [
        lang,
        once(async () => {
            const [file, english] = await Promise.all([
                loadNames(lang),
                lang === 'en' ? undefined : loadNames('en'),
            ]);
            return decodeNames(file, lang, english);
        }),
    ];
}));
/**
 * What the last image check found (data/missing-images.json): the
 * names static.nanoka.cc did not serve, and which of them gi-cdn.ley-courier.workers.dev
 * serves. Resolve URLs with `imageUrlOf` (`@gdt/game-data/image-url`).
 */
export const loadImageCoverage = once(async () => {
    const file = (await import('../data/missing-images.json')).default;
    return { missing: new Set(file.missing), hosted: new Set(file.hosted ?? []) };
});
/** The names static.nanoka.cc did not serve at the last check (see loadImageCoverage). */
export const loadMissingImages = once(async () => (await loadImageCoverage()).missing);
