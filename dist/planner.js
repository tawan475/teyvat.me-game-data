/**
 * The planner's tables: what every character, weapon and material costs, and
 * where it comes from (planner.json). A module of its own because the index
 * holds every language's text loaders, which a bundler cannot drop: whoever
 * needs the planner alone (the tracker's Worker) imports `@gdt/game-data/planner`.
 */
import { once } from "./once.js";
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
