/**
 * Who and where to farm what planner.json doesn't place by itself:
 * `data/farming.json` decoded, and pure lookups over it.
 *
 * - Normal bosses (40 resin) with their boss materials and Ascension Gems.
 * - Enemy groups (the Adventurer Handbook's "Slime", "Hilichurl Shooter"…)
 *   with the common and elite drops they preview.
 * - Local specialties with their region (Mondstadt … Snezhnaya), the game
 *   areas their source text names, and that text.
 * - Artifact domains (20 resin) with the artifact sets they drop.
 *
 * Talent and weapon domains, weekly bosses and ley lines are in planner.json
 * (`loadPlanner`). Everything comes from the game data (the Adventurer
 * Handbook, the items' own source text, the artifact domains' entrances and
 * reward previews) plus a hand-kept list where those lack
 * something. Families are lists of GOOD keys, lowest tier first; the first
 * is the family's key in planner.json.
 */
/** Stable sort by `rank` (rows keep their order on ties). */
function ranked(rows, rank) {
    return rows
        .map((row, i) => [rank(row), i, row])
        .sort((a, b) => a[0] - b[0] || a[1] - b[1])
        .map(([, , row]) => row);
}
/** key -> the rows whose families (or keys) hold it, in row order. */
function index(rows, keys) {
    const map = new Map();
    for (const row of rows) {
        for (const key of new Set(keys(row))) {
            const list = map.get(key);
            if (list)
                list.push(row);
            else
                map.set(key, [row]);
        }
    }
    return map;
}
/** Decodes `data/farming.json` (exported for tests; apps use loadFarming). */
export function decodeFarming(file) {
    const regions = file.regions.map(([id, name]) => ({ id, name }));
    const regionById = new Map(regions.map((r) => [r.id, r]));
    const bosses = file.bosses.map(([id, name, handbookAr, drops, gems, monsters]) => ({
        id,
        name,
        handbookAr,
        drops,
        gems,
        monsters,
    }));
    const enemies = file.enemies.map(([id, name, category, common, elite, monsters]) => ({
        id,
        name,
        category,
        common,
        elite,
        monsters,
    }));
    const local = file.local.map(([key, region, areas, hints]) => ({
        key,
        region: regionById.get(region) ?? null,
        areas,
        hints,
    }));
    const artifactDomains = (file.artifactDomains ?? []).map(([id, name, region, ar, resin, sets, rarities]) => ({
        id,
        name,
        region: regionById.get(region) ?? null,
        ar,
        resin,
        sets,
        rarities,
    }));
    const gemBossesOf = new Map([...index(bosses, (b) => b.gems.flat())].map(([key, list]) => [
        key,
        ranked(list, (b) => b.gems.length),
    ]));
    const families = (e) => e.common.length + e.elite.length;
    const enemiesOf = new Map();
    for (const category of ['common', 'elite']) {
        for (const [key, list] of index(enemies, (e) => e[category].flat())) {
            enemiesOf.set(key, ranked(list, (e) => (e.category === category ? 0 : 1000) + families(e)));
        }
    }
    return {
        regions,
        bosses,
        enemies,
        local,
        bossesOf: index(bosses, (b) => b.drops),
        gemBossesOf,
        enemiesOf,
        localOf: new Map(local.map((l) => [l.key, l])),
        artifactDomains,
        artifactDomainsOf: index(artifactDomains, (d) => d.sets),
    };
}
let loading;
/** The farming sources (cached; a failed load is retried next call). */
export function loadFarming() {
    loading ??= import('../data/farming.json')
        .then((m) => decodeFarming(m.default))
        .catch((error) => {
        loading = undefined;
        throw error;
    });
    return loading;
}
/**
 * Where to farm a material, by GOOD key (any tier): the normal bosses of a
 * boss material, the bosses dropping a gem, the enemies dropping a common or
 * elite drop, or a local specialty's region and areas. null for anything
 * else (domains, weekly bosses and ley lines are in planner.json) and for
 * items without a known source.
 */
export function farmingSource(farming, key) {
    const base = { region: null, handbookAr: 0, bosses: [], enemies: [], hints: [] };
    const lowestAr = (bosses) => Math.min(...bosses.map((b) => b.handbookAr));
    const bosses = farming.bossesOf.get(key);
    if (bosses?.length)
        return {
            ...base,
            kind: 'boss',
            names: bosses.map((b) => b.name),
            handbookAr: lowestAr(bosses),
            bosses,
        };
    const gemBosses = farming.gemBossesOf.get(key);
    if (gemBosses?.length)
        return {
            ...base,
            kind: 'gem',
            names: gemBosses.map((b) => b.name),
            handbookAr: lowestAr(gemBosses),
            bosses: gemBosses,
        };
    const enemies = farming.enemiesOf.get(key);
    if (enemies?.length)
        return { ...base, kind: 'enemy', names: enemies.map((e) => e.name), enemies };
    const local = farming.localOf.get(key);
    if (local)
        return {
            ...base,
            kind: 'local',
            names: [...local.areas],
            region: local.region,
            hints: local.hints,
        };
    return null;
}
/** Local specialties grouped by region, in the game's region order (unknown region last). */
export function localByRegion(farming) {
    const groups = new Map();
    for (const region of farming.regions)
        groups.set(region.id, { region, local: [] });
    for (const item of farming.local) {
        const id = item.region?.id ?? 0;
        if (!groups.has(id))
            groups.set(id, { region: item.region, local: [] });
        groups.get(id).local.push(item);
    }
    return [...groups.values()]
        .filter((g) => g.local.length > 0)
        .sort((a, b) => (a.region?.id ?? Infinity) - (b.region?.id ?? Infinity));
}
/** The artifact domains dropping a set (GOOD key), in entry order; empty when no domain does. */
export function artifactDomainsFor(farming, setKey) {
    return farming.artifactDomainsOf.get(setKey) ?? [];
}
