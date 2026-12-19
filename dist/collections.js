/**
 * The game's collections: what the Archive, the Adventurer Handbook, the
 * recipe book, the Aranara notebook, Genius Invokation TCG and the wardrobe
 * list, by the ids the server sends for them (CodexDataFullNotify,
 * PlayerInvestigationAllInfoNotify, CookDataNotify, AranaraCollectionDataNotify,
 * GCGDSDataNotify, AvatarDataNotify and the weapon skin notify).
 *
 * The sections come in topics (TOPICS: what one page needs), one chunk each:
 * `data/collections/<topic>.json` holds its sections' rows (columns in
 * SECTIONS), `data/text/collections/<topic>-<lang>.json` their names, one file
 * per language, and `data/collections/summary.json` only counts. All load
 * lazily, apart from the rest of the package:
 *
 *   const data = await loadCollections(['recipes'])
 *   const text = await collectionText('ja', ['recipes'])
 *   for (const recipe of data.recipes) text.recipes.get(recipe.id)?.name
 *
 * Without topics, both load every topic.
 */
import { DATA_FILES, SUMMARY_FILE, TEXT_FILES } from "./collection-files.js";
/** Each section's data columns (after `id`) and its text columns, in file order. */
export const SECTIONS = {
    // Archive (CodexType QUEST, WEAPON, ANIMAL, MATERIAL, BOOKS, PUSHTIPS, VIEW, RELIQUARY)
    /** Story → quests: a main quest's codex entry. */
    quests: { columns: ['quest', 'chapter', 'order'], text: ['name'] },
    /** The chapters those quests belong to ("Prologue: Act I"). */
    chapters: { columns: ['city', 'icon'], text: ['number', 'name'] },
    /** Weapons: codex id = 30,200,000 + the weapon id; `icon` the weapon's. */
    weapons: { columns: ['weapon', 'order', 'icon'], text: ['name'] },
    /** Living Beings: codex id = the monster or animal id. `kind` 'monster' or 'animal'; `category` its tab ("hilichurl", "fish"…); `count` what the game counts ("kill", "capture"…). */
    livingBeings: { columns: ['kind', 'category', 'count', 'order', 'icon'], text: ['name'] },
    /** Materials (the Archive's item list). */
    materials: { columns: ['material', 'order', 'icon'], text: ['name'] },
    /** Books: one entry per volume; `series` is a bookSeries id. */
    books: { columns: ['material', 'series', 'order', 'icon'], text: ['name'] },
    bookSeries: { columns: [], text: ['name'] },
    /**
     * Tutorials. Entries with the same `group` (0: none) are one in the game's Archive: the World
     * Level tips, one per level, of which the player has those reached.
     */
    tutorials: { columns: ['tutorial', 'type', 'order', 'icon', 'group'], text: ['name'] },
    /** Viewpoints: `area` is a WorldArea id. */
    viewpoints: { columns: ['city', 'scene', 'area', 'order', 'image'], text: ['name'] },
    /** Artifacts: one entry per set and rarity (`level`); `icon` its flower (else the first piece it has). */
    artifacts: { columns: ['set', 'level', 'order', 'icon'], text: ['name'] },
    /**
     * World Quests (not an Archive list in game: a checklist, from v7.1.29). id = the quest's MainQuest
     * id; `city` its region (a cities id, 0: other), `order` its place in the region (the wiki's order),
     * `chapter` its series (a chapters id, 0: none), `quests` every MainQuest id that is this quest (done
     * when the capture's `quests.finished` has any). Hand-kept from the wiki's World Quest list.
     */
    worldQuests: { columns: ['city', 'order', 'chapter', 'quests'], text: ['name'] },
    // Adventurer Handbook
    handbookChapters: { columns: ['city', 'unlockLevel'], text: ['name'] },
    /** A chapter's targets; `chapter` is a handbookChapters id. */
    handbookTargets: {
        columns: ['chapter', 'quest', 'progress', 'order', 'icon', 'image'],
        text: ['name'],
    },
    // Recipes and Aranara
    /** Cooking recipes: `rarity` 1-5, `maxProficiency` the dishes to master it. */
    recipes: { columns: ['rarity', 'maxProficiency', 'type', 'icon'], text: ['name'] },
    /** Aranara collections (the notebook has no names of its own). */
    aranara: { columns: ['type'], text: [] },
    // Genius Invokation TCG
    /** Character cards (ids < 10,000); `tags` element, weapon and faction ("ELEMENT_PYRO"…). */
    tcgCharacters: { columns: ['hp', 'energy', 'tags'], text: ['name'] },
    /** Action cards a player can own; `type` "EVENT", "WEAPON", "ASSIST"… */
    tcgCards: { columns: ['type'], text: ['name'] },
    /** Card backs. */
    tcgCardBacks: { columns: ['item', 'order', 'prefab'], text: ['name'] },
    /** Playmats. */
    tcgPlaymats: { columns: ['item', 'order'], text: ['name'] },
    /** Player levels (id = the level): EXP to reach the next. */
    tcgLevels: { columns: ['exp'], text: [] },
    /** Boss duels: the monster, its normal and hard level. */
    tcgBosses: { columns: ['monster', 'normalLevel', 'hardLevel'], text: [] },
    // Wardrobe
    /**
     * Outfits (id = the costume id the server sends); `character` a character id. `hidden` 1: the game
     * lists it only once owned (event outfits; debug ones nobody owns).
     */
    outfits: {
        columns: ['character', 'item', 'quality', 'isDefault', 'icon', 'sideIcon', 'hidden'],
        text: ['name'],
    },
    /** Wind gliders; `hidden` 1 as for outfits. */
    gliders: { columns: ['icon', 'hidden'], text: ['name'] },
    /** Weapon skins: `group` a weaponSkinGroups id, `weaponType` "SWORD_ONE_HAND"… */
    weaponSkins: { columns: ['group', 'weaponType', 'quality', 'item', 'icon'], text: ['name'] },
    weaponSkinGroups: { columns: ['skins'], text: ['name'] },
    /** Sprint trails: `character` the character it belongs to. */
    trails: { columns: ['character', 'item', 'icon'], text: ['name'] },
    /** Namecards (MATERIAL_NAMECARD items): `picture` the card's art. */
    namecards: { columns: ['icon', 'picture'], text: ['name'] },
    // Exploration (GetSceneAreaRsp, PlayerOfferingDataNotify, CityReputationDataNotify, GetScenePointRsp)
    /** Regions; `statue` is the Statue of The Seven's name, `statueMaxLevel` its top level (0: no Statue), `reputationMaxLevel` the reputation's (0: none). */
    cities: { columns: ['reputationMaxLevel', 'areas', 'statueMaxLevel'], text: ['name', 'statue'] },
    /** Map areas (WorldArea id); `area1` / `area2` the ids the exploration messages send, `level` 1 or 2; `exploreTotal` a level-1 area's exploration total (GetAreaExplorePointRsp's points against it), 0 for the others. */
    areas: { columns: ['scene', 'area1', 'area2', 'level', 'city', 'exploreTotal'], text: ['name'] },
    /** Offerings (Frostbearing Tree, Sacred Sakura…); `available` the game's "… Offering(s) Available" line, a fallback where `name` is empty (offerings 1-9 and 16 have none). */
    offerings: { columns: ['maxLevel'], text: ['name', 'available'] },
    /** Scene points: id = scene × 100,000 + point id; `kind` waypoint, statue (Statues of The Seven and the special towers), domain, domainExit, sceneEntry, vehicle, mark, building, tower; `area` an areas.area1. Named where the game names them (domains, scene entries). */
    scenePoints: { columns: ['scene', 'point', 'kind', 'area', 'gadget'], text: ['name'] },
    // Battle Pass (BattlePassAllDataNotify)
    bpSchedules: { columns: ['begin', 'end'], text: ['name'] },
    /** Missions: `refresh` daily, weekly, schedule…; `points` per completion, `progress` its target. */
    bpMissions: { columns: ['schedule', 'refresh', 'points', 'progress'], text: ['name'] },
    /** Points to the next level (id = the level). */
    bpLevels: { columns: ['points'], text: [] },
    /** Rewards per level and reward plan: id = plan × 1,000 + level. */
    bpRewards: { columns: ['plan', 'level', 'free', 'paid'], text: [] },
    // Hangout Events (CoopDataNotify)
    hangouts: { columns: ['character', 'order', 'icon'], text: ['name', 'title'] },
    /** A hangout's endings (its POINT_END points). */
    hangoutEndings: { columns: ['chapter', 'order'], text: ['name'] },
    hangoutCgs: { columns: ['chapter', 'order', 'type'], text: ['name'] },
    hangoutRewards: { columns: ['chapter', 'order', 'reward'], text: ['name'] },
    // Furnishing (UnlockedFurnitureFormulaDataNotify, UnlockedFurnitureSuiteDataNotify)
    /** Blueprints, by the furnishing they make (the id the server's blueprint list sends); `formula` the recipe. */
    blueprints: { columns: ['formula', 'exp'], text: ['name'] },
    furnitureSets: { columns: ['icon'], text: ['name'] },
    furnishings: { columns: ['rarity', 'comfort', 'load', 'icon'], text: ['name'] },
    // Serenitea Pot (HomeBasicInfoNotify, HomeAvatarAllFinishRewardNotify)
    /** Trust Rank (id = the level): EXP to the next. */
    potLevels: { columns: ['exp', 'realms'], text: [] },
    realms: { columns: ['image'], text: ['name'] },
    /** Companion reward events: the character and the furnishing set that rewards them. */
    companionRewards: { columns: ['character', 'set', 'reward'], text: [] },
    companions: { columns: ['character', 'furniture'], text: ['name'] },
    /**
     * The Pot's music, "Radiant Spincrystals" (from v7.1.47; id = the BGM id HomeAllUnlockedBgmIdListNotify
     * sends): `city` its region (a cities id; 99 "other"), `number` the crystal's ("Radiant Spincrystal 24";
     * 0 for songs without one), `item` the item that unlocks it (0: none), `isDefault` 1 when unlocked from
     * the start, `order` the game's sort key (higher first within a region); `name` the song's. Miliastra
     * Wonderland's songs are left out. See `spincrystals()`.
     */
    spincrystals: { columns: ['city', 'number', 'item', 'isDefault', 'order'], text: ['name'] },
    // Crafting (CombineDataNotify, ForgeDataNotify, CompoundDataNotify)
    /** Crafting Bench recipes: the item made; `icon` its icon. */
    // `recipe`: the Crafting Bench tab it is on: '' Crafting, 'convert' Convert (from v7.3.4).
    crafting: { columns: ['result', 'type', 'subType', 'icon', 'recipe'], text: ['name'] },
    /** The blacksmith's: ores and weapons; `icon` the item's. */
    forging: { columns: ['result', 'icon'], text: ['name'] },
    /** Processing (the cooking pot's ingredients). */
    processing: { columns: ['result', 'type', 'icon'], text: ['name'] },
    // Lone id lists the capture tells apart by these ids (2026-10-27)
    /**
     * Domain entrances (DungeonEntry id: the first-clear reward list sends these, 7.1: only the
     * `trial` ones, the Trounce Domains); `point` the entrance's scene point, named by it; `onMap` 1
     * when the map shows that point (a domain point not set to "Never"; from v7.1.21).
     */
    domainEntries: { columns: ['type', 'scene', 'point', 'picture', 'onMap'], text: ['name'] },
    /** NPCs met (MetNpcIdListNotify ids 2-1,052); `character` set for playable characters (named by them). */
    npcsMet: { columns: ['character'], text: ['name', 'title'] },
    /** Natlan tribal chapters 1-18: `tribe` a tribes id, `chapter` the quest chapter. */
    tribalChapters: { columns: ['tribe', 'chapter', 'quest'], text: ['number', 'name'] },
    /** Natlan's tribes. */
    tribes: { columns: ['icon'], text: ['name', 'title'] },
    // Events (GetActivityInfoRsp)
    /** Events (NewActivity id = the activity id the server sends); `type` "sea_lamp"…; `watchers` its eventWatchers ids. */
    events: { columns: ['type', 'watchers'], text: ['name'] },
    /** An event's progress counters: `progress` the target; `name` the challenge text ({param0} placeholders as the game writes them). */
    eventWatchers: { columns: ['progress', 'reward'], text: ['name'] },
    /**
     * Monsters by monster id (what AllSeenMonsterNotify lists): `describe` the Archive's describe id (0 for
     * variants it doesn't list), `type` "ordinary"/"boss"…, `level` "boss"/"elite"/"" (the game's security
     * level), icon from the describe row; name = the Archive's name, else the monster's own.
     */
    monsters: { columns: ['describe', 'type', 'level', 'icon'], text: ['name'] },
    /**
     * World watchers (_WorldWatcherAllDataNotify): the memory book, Moon Night card and offering-quest goals,
     * `goal` the group the game rewards them in ("holiday_memory_book"…; "" for none).
     */
    worldWatchers: { columns: ['progress', 'reward', 'goal'], text: ['name'] },
    /**
     * Adventure Rank levels 1-60 (PlayerLevelRewardUpdateNotify lists the claimed ones): EXP to the next
     * level, the reward id and its items as [item id, count, item id, count…].
     */
    arLevels: { columns: ['exp', 'reward', 'items'], text: ['unlock'] },
    /**
     * Profile pictures (gi_player.profilePicture.id): the round icon ("" for none), and the character
     * (10000005) or outfit (200501) it comes with, 0 for the rest. Players who picked theirs before
     * pictures had ids still send only those two (profilePicture.avatarId, costumeId).
     */
    profilePictures: { columns: ['icon', 'look'], text: [] },
    /** Profile picture frames (gi_player.profilePicture.frameId): the sprite ("" unknown), the frame group. */
    profileFrames: { columns: ['icon', 'group'], text: [] },
    /** Music game songs (by song id): cover; name and the character it is about. */
    musicSongs: { columns: ['icon'], text: ['name', 'artist'] },
    /** Music game beatmaps (_MusicGameBookAllDataNotify `_beatmap_id`): song, difficulty 1-4, reward. */
    musicBeatmaps: { columns: ['song', 'difficulty', 'reward'], text: [] },
    /** Flower-Feather Clan tasks (_FlowerLandReputationDataNotify task ids): group, quest; name and blurb. */
    flowerLandTasks: { columns: ['group', 'quest', 'startQuest'], text: ['name', 'description'] },
    /** Flower-Feather Clan task groups ("Selenic Chronicles: Part I"…): their tasks and reward. */
    flowerLandGroups: { columns: ['tasks', 'reward'], text: ['name'] },
};
export const COLLECTION_SECTIONS = Object.keys(SECTIONS);
/**
 * The topics: the chunks the sections are loaded in, by what one page needs. Every section is in exactly
 * one; a new topic needs src/collection-files.ts generated again (it lists the chunks).
 */
export const TOPICS = {
    archive: [
        'quests',
        'chapters',
        'weapons',
        'livingBeings',
        'materials',
        'books',
        'bookSeries',
        'tutorials',
        'viewpoints',
        'artifacts',
        'worldQuests',
    ],
    handbook: ['handbookChapters', 'handbookTargets'],
    recipes: ['recipes'],
    aranara: ['aranara'],
    tcg: ['tcgCharacters', 'tcgCards', 'tcgCardBacks', 'tcgPlaymats', 'tcgLevels', 'tcgBosses'],
    wardrobe: ['outfits', 'gliders', 'weaponSkins', 'weaponSkinGroups', 'trails', 'namecards'],
    world: ['cities', 'areas', 'offerings', 'scenePoints', 'worldWatchers'],
    battlePass: ['bpSchedules', 'bpMissions', 'bpLevels', 'bpRewards'],
    hangouts: ['hangouts', 'hangoutEndings', 'hangoutCgs', 'hangoutRewards'],
    home: [
        'blueprints',
        'furnitureSets',
        'furnishings',
        'potLevels',
        'realms',
        'companionRewards',
        'companions',
        'spincrystals',
    ],
    crafting: ['crafting', 'forging', 'processing'],
    domains: ['domainEntries'],
    npcs: ['npcsMet'],
    natlan: ['tribalChapters', 'tribes', 'flowerLandTasks', 'flowerLandGroups'],
    events: ['events', 'eventWatchers'],
    monsters: ['monsters'],
    player: ['arLevels', 'profilePictures', 'profileFrames'],
    music: ['musicSongs', 'musicBeatmaps'],
};
export const COLLECTION_TOPICS = Object.keys(TOPICS);
/** Decodes a collections file (what loadCollections does): the sections given, empty where it has none. */
export function decodeCollections(file, sections = COLLECTION_SECTIONS) {
    const out = {};
    for (const section of sections) {
        const columns = file.columns[section] ?? SECTIONS[section].columns;
        out[section] = (file.sections[section] ?? []).map(([id, ...cells]) => {
            const entry = { id };
            columns.forEach((column, i) => (entry[column] = cells[i]));
            return entry;
        });
    }
    return out;
}
/** Builds the maps from a text file (what collectionText does): the sections given, empty where it has none. */
export function decodeCollectionText(file, sections = COLLECTION_SECTIONS) {
    const out = {};
    for (const section of sections) {
        const columns = file.columns[section] ?? SECTIONS[section].text;
        const map = new Map();
        for (const [id, value] of Object.entries(file.sections[section] ?? {})) {
            const texts = Array.isArray(value) ? value : [value];
            const entry = {};
            columns.forEach((column, i) => (entry[column] = texts[i] ?? ''));
            map.set(Number(id), entry);
        }
        out[section] = map;
    }
    return out;
}
/** One file per topic, with that topic's sections (how the build writes them). */
export function splitCollections(file) {
    const out = {};
    for (const topic of COLLECTION_TOPICS) {
        const columns = {};
        const sections = {};
        for (const section of TOPICS[topic]) {
            if (file.columns[section] !== undefined)
                columns[section] = file.columns[section];
            if (file.sections[section] !== undefined)
                sections[section] = file.sections[section];
        }
        out[topic] = { columns, sections };
    }
    return out;
}
/** Topic files back in one (sections in SECTIONS order). */
export function mergeCollections(files) {
    const columns = {};
    const sections = {};
    for (const file of files) {
        Object.assign(columns, file.columns);
        Object.assign(sections, file.sections);
    }
    const ordered = (from) => Object.fromEntries(COLLECTION_SECTIONS.filter((s) => s in from).map((s) => [s, from[s]]));
    return { columns: ordered(columns), sections: ordered(sections) };
}
/** The column `summary.groups` counts a section's rows by. */
const GROUP_BY = {
    livingBeings: 'category',
    tutorials: 'type',
    tcgCards: 'type',
    outfits: 'isDefault',
    weaponSkins: 'weaponType',
    crafting: 'type',
    domainEntries: 'type',
    events: 'type',
    monsters: 'type',
    worldWatchers: 'goal',
    musicBeatmaps: 'difficulty',
    worldQuests: 'city',
    spincrystals: 'city',
};
/** The summary chunk's counts, from every topic's rows. */
export function summarizeCollections(file) {
    const summary = { sections: {}, groups: {} };
    const count = (group, key) => {
        const counts = (summary.groups[group] ??= {});
        counts[String(key)] = (counts[String(key)] ?? 0) + 1;
    };
    const data = decodeCollections(file);
    for (const section of COLLECTION_SECTIONS) {
        const rows = file.sections[section];
        if (!rows)
            continue;
        summary.sections[section] = rows.length;
        const column = GROUP_BY[section];
        if (column)
            for (const entry of data[section])
                count(section, entry[column]);
    }
    for (const point of data.scenePoints) {
        count('scenePoints', point.scene);
        count('scenePoints', `${String(point.scene)}:${String(point.kind)}`);
    }
    for (const area of data.areas)
        count('areas', area.scene);
    for (const [name, group] of Object.entries(summary.groups)) {
        summary.groups[name] = Object.fromEntries(Object.entries(group).sort(([a], [b]) => a.localeCompare(b, 'en', { numeric: true })));
    }
    return summary;
}
function once(load) {
    let promise;
    return () => (promise ??= load());
}
const dataLoaders = Object.fromEntries(COLLECTION_TOPICS.map((topic) => [
    topic,
    once(async () => (await DATA_FILES[topic]()).default),
]));
const textLoaders = Object.fromEntries(Object.entries(TEXT_FILES).map(([lang, files]) => [
    lang,
    Object.fromEntries(COLLECTION_TOPICS.map((topic) => [
        topic,
        once(async () => (await files[topic]()).default),
    ])),
]));
const sectionsOf = (topics) => topics.flatMap((topic) => TOPICS[topic]);
export async function loadCollections(topics = COLLECTION_TOPICS) {
    const files = await Promise.all(topics.map((topic) => dataLoaders[topic]()));
    return decodeCollections(mergeCollections(files), sectionsOf(topics));
}
export async function collectionText(lang = 'en', topics = COLLECTION_TOPICS) {
    const loaders = textLoaders[lang] ?? textLoaders.en;
    const files = await Promise.all(topics.map((topic) => loaders[topic]()));
    return decodeCollectionText(mergeCollections(files), sectionsOf(topics));
}
/** The counts a hub shows (data/collections/summary.json, its own small chunk). */
export const loadCollectionSummary = once(async () => (await SUMMARY_FILE()).default);
/** The `spincrystals` rows typed, in the game's order: by region (cities id ascending), then `order` high to low. */
export function spincrystals(data) {
    return data.spincrystals
        .map((row) => ({
        id: row.id,
        city: row.city,
        number: row.number || null,
        item: row.item || null,
        isDefault: row.isDefault === 1,
        order: row.order,
    }))
        .sort((a, b) => a.city - b.city || b.order - a.order || a.id - b.id);
}
/**
 * The Radiant Spincrystal songs (the `home` topic's chunk), typed and in the game's order; names come
 * from `collectionText(lang, ['home'])` → `.spincrystals.get(id)?.name`.
 */
export async function loadSpincrystals() {
    return spincrystals(await loadCollections(['home']));
}
