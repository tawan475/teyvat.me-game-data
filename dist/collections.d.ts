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
import type { Language } from './language.ts';
/** Each section's data columns (after `id`) and its text columns, in file order. */
export declare const SECTIONS: {
    /** Story → quests: a main quest's codex entry. */
    readonly quests: {
        readonly columns: readonly ["quest", "chapter", "order"];
        readonly text: readonly ["name"];
    };
    /** The chapters those quests belong to ("Prologue: Act I"). */
    readonly chapters: {
        readonly columns: readonly ["city", "icon"];
        readonly text: readonly ["number", "name"];
    };
    /** Weapons: codex id = 30,200,000 + the weapon id; `icon` the weapon's. */
    readonly weapons: {
        readonly columns: readonly ["weapon", "order", "icon"];
        readonly text: readonly ["name"];
    };
    /** Living Beings: codex id = the monster or animal id. `kind` 'monster' or 'animal'; `category` its tab ("hilichurl", "fish"…); `count` what the game counts ("kill", "capture"…). */
    readonly livingBeings: {
        readonly columns: readonly ["kind", "category", "count", "order", "icon"];
        readonly text: readonly ["name"];
    };
    /** Materials (the Archive's item list). */
    readonly materials: {
        readonly columns: readonly ["material", "order", "icon"];
        readonly text: readonly ["name"];
    };
    /** Books: one entry per volume; `series` is a bookSeries id. */
    readonly books: {
        readonly columns: readonly ["material", "series", "order", "icon"];
        readonly text: readonly ["name"];
    };
    readonly bookSeries: {
        readonly columns: readonly [];
        readonly text: readonly ["name"];
    };
    /**
     * Tutorials. Entries with the same `group` (0: none) are one in the game's Archive: the World
     * Level tips, one per level, of which the player has those reached.
     */
    readonly tutorials: {
        readonly columns: readonly ["tutorial", "type", "order", "icon", "group"];
        readonly text: readonly ["name"];
    };
    /** Viewpoints: `area` is a WorldArea id. */
    readonly viewpoints: {
        readonly columns: readonly ["city", "scene", "area", "order", "image"];
        readonly text: readonly ["name"];
    };
    /** Artifacts: one entry per set and rarity (`level`); `icon` its flower (else the first piece it has). */
    readonly artifacts: {
        readonly columns: readonly ["set", "level", "order", "icon"];
        readonly text: readonly ["name"];
    };
    /**
     * World Quests (not an Archive list in game: a checklist, from v7.1.29). id = the quest's MainQuest
     * id; `city` its region (a cities id, 0: other), `order` its place in the region (the wiki's order),
     * `chapter` its series (a chapters id, 0: none), `quests` every MainQuest id that is this quest (done
     * when the capture's `quests.finished` has any). Hand-kept from the wiki's World Quest list.
     */
    readonly worldQuests: {
        readonly columns: readonly ["city", "order", "chapter", "quests"];
        readonly text: readonly ["name"];
    };
    readonly handbookChapters: {
        readonly columns: readonly ["city", "unlockLevel"];
        readonly text: readonly ["name"];
    };
    /** A chapter's targets; `chapter` is a handbookChapters id. */
    readonly handbookTargets: {
        readonly columns: readonly ["chapter", "quest", "progress", "order", "icon", "image"];
        readonly text: readonly ["name"];
    };
    /** Cooking recipes: `rarity` 1-5, `maxProficiency` the dishes to master it. */
    readonly recipes: {
        readonly columns: readonly ["rarity", "maxProficiency", "type", "icon"];
        readonly text: readonly ["name"];
    };
    /** Aranara collections (the notebook has no names of its own). */
    readonly aranara: {
        readonly columns: readonly ["type"];
        readonly text: readonly [];
    };
    /** Character cards (ids < 10,000); `tags` element, weapon and faction ("ELEMENT_PYRO"…). */
    readonly tcgCharacters: {
        readonly columns: readonly ["hp", "energy", "tags"];
        readonly text: readonly ["name"];
    };
    /** Action cards a player can own; `type` "EVENT", "WEAPON", "ASSIST"… */
    readonly tcgCards: {
        readonly columns: readonly ["type"];
        readonly text: readonly ["name"];
    };
    /** Card backs. */
    readonly tcgCardBacks: {
        readonly columns: readonly ["item", "order", "prefab"];
        readonly text: readonly ["name"];
    };
    /** Playmats. */
    readonly tcgPlaymats: {
        readonly columns: readonly ["item", "order"];
        readonly text: readonly ["name"];
    };
    /** Player levels (id = the level): EXP to reach the next. */
    readonly tcgLevels: {
        readonly columns: readonly ["exp"];
        readonly text: readonly [];
    };
    /** Boss duels: the monster, its normal and hard level. */
    readonly tcgBosses: {
        readonly columns: readonly ["monster", "normalLevel", "hardLevel"];
        readonly text: readonly [];
    };
    /**
     * Outfits (id = the costume id the server sends); `character` a character id. `hidden` 1: the game
     * lists it only once owned (event outfits; debug ones nobody owns).
     */
    readonly outfits: {
        readonly columns: readonly ["character", "item", "quality", "isDefault", "icon", "sideIcon", "hidden"];
        readonly text: readonly ["name"];
    };
    /** Wind gliders; `hidden` 1 as for outfits. */
    readonly gliders: {
        readonly columns: readonly ["icon", "hidden"];
        readonly text: readonly ["name"];
    };
    /** Weapon skins: `group` a weaponSkinGroups id, `weaponType` "SWORD_ONE_HAND"… */
    readonly weaponSkins: {
        readonly columns: readonly ["group", "weaponType", "quality", "item", "icon"];
        readonly text: readonly ["name"];
    };
    readonly weaponSkinGroups: {
        readonly columns: readonly ["skins"];
        readonly text: readonly ["name"];
    };
    /** Sprint trails: `character` the character it belongs to. */
    readonly trails: {
        readonly columns: readonly ["character", "item", "icon"];
        readonly text: readonly ["name"];
    };
    /** Namecards (MATERIAL_NAMECARD items): `picture` the card's art. */
    readonly namecards: {
        readonly columns: readonly ["icon", "picture"];
        readonly text: readonly ["name"];
    };
    /** Regions; `statue` is the Statue of The Seven's name, `statueMaxLevel` its top level (0: no Statue), `reputationMaxLevel` the reputation's (0: none). */
    readonly cities: {
        readonly columns: readonly ["reputationMaxLevel", "areas", "statueMaxLevel"];
        readonly text: readonly ["name", "statue"];
    };
    /** Map areas (WorldArea id); `area1` / `area2` the ids the exploration messages send, `level` 1 or 2; `exploreTotal` a level-1 area's exploration total (GetAreaExplorePointRsp's points against it), 0 for the others. */
    readonly areas: {
        readonly columns: readonly ["scene", "area1", "area2", "level", "city", "exploreTotal"];
        readonly text: readonly ["name"];
    };
    /** Offerings (Frostbearing Tree, Sacred Sakura…); `available` the game's "… Offering(s) Available" line, a fallback where `name` is empty (offerings 1-9 and 16 have none). */
    readonly offerings: {
        readonly columns: readonly ["maxLevel"];
        readonly text: readonly ["name", "available"];
    };
    /** Scene points: id = scene × 100,000 + point id; `kind` waypoint, statue (Statues of The Seven and the special towers), domain, domainExit, sceneEntry, vehicle, mark, building, tower; `area` an areas.area1. Named where the game names them (domains, scene entries). */
    readonly scenePoints: {
        readonly columns: readonly ["scene", "point", "kind", "area", "gadget"];
        readonly text: readonly ["name"];
    };
    readonly bpSchedules: {
        readonly columns: readonly ["begin", "end"];
        readonly text: readonly ["name"];
    };
    /** Missions: `refresh` daily, weekly, schedule…; `points` per completion, `progress` its target. */
    readonly bpMissions: {
        readonly columns: readonly ["schedule", "refresh", "points", "progress"];
        readonly text: readonly ["name"];
    };
    /** Points to the next level (id = the level). */
    readonly bpLevels: {
        readonly columns: readonly ["points"];
        readonly text: readonly [];
    };
    /** Rewards per level and reward plan: id = plan × 1,000 + level. */
    readonly bpRewards: {
        readonly columns: readonly ["plan", "level", "free", "paid"];
        readonly text: readonly [];
    };
    readonly hangouts: {
        readonly columns: readonly ["character", "order", "icon"];
        readonly text: readonly ["name", "title"];
    };
    /** A hangout's endings (its POINT_END points). */
    readonly hangoutEndings: {
        readonly columns: readonly ["chapter", "order"];
        readonly text: readonly ["name"];
    };
    readonly hangoutCgs: {
        readonly columns: readonly ["chapter", "order", "type"];
        readonly text: readonly ["name"];
    };
    readonly hangoutRewards: {
        readonly columns: readonly ["chapter", "order", "reward"];
        readonly text: readonly ["name"];
    };
    /** Blueprints, by the furnishing they make (the id the server's blueprint list sends); `formula` the recipe. */
    readonly blueprints: {
        readonly columns: readonly ["formula", "exp"];
        readonly text: readonly ["name"];
    };
    readonly furnitureSets: {
        readonly columns: readonly ["icon"];
        readonly text: readonly ["name"];
    };
    readonly furnishings: {
        readonly columns: readonly ["rarity", "comfort", "load", "icon"];
        readonly text: readonly ["name"];
    };
    /** Trust Rank (id = the level): EXP to the next. */
    readonly potLevels: {
        readonly columns: readonly ["exp", "realms"];
        readonly text: readonly [];
    };
    readonly realms: {
        readonly columns: readonly ["image"];
        readonly text: readonly ["name"];
    };
    /** Companion reward events: the character and the furnishing set that rewards them. */
    readonly companionRewards: {
        readonly columns: readonly ["character", "set", "reward"];
        readonly text: readonly [];
    };
    readonly companions: {
        readonly columns: readonly ["character", "furniture"];
        readonly text: readonly ["name"];
    };
    /**
     * The Pot's music, "Radiant Spincrystals" (from v7.1.47; id = the BGM id HomeAllUnlockedBgmIdListNotify
     * sends): `city` its region (a cities id; 99 "other"), `number` the crystal's ("Radiant Spincrystal 24";
     * 0 for songs without one), `item` the item that unlocks it (0: none), `isDefault` 1 when unlocked from
     * the start, `order` the game's sort key (higher first within a region); `name` the song's. Miliastra
     * Wonderland's songs are left out. See `spincrystals()`.
     */
    readonly spincrystals: {
        readonly columns: readonly ["city", "number", "item", "isDefault", "order"];
        readonly text: readonly ["name"];
    };
    /** Crafting Bench recipes: the item made; `icon` its icon. */
    readonly crafting: {
        readonly columns: readonly ["result", "type", "subType", "icon", "recipe"];
        readonly text: readonly ["name"];
    };
    /** The blacksmith's: ores and weapons; `icon` the item's. */
    readonly forging: {
        readonly columns: readonly ["result", "icon"];
        readonly text: readonly ["name"];
    };
    /** Processing (the cooking pot's ingredients). */
    readonly processing: {
        readonly columns: readonly ["result", "type", "icon"];
        readonly text: readonly ["name"];
    };
    /**
     * Domain entrances (DungeonEntry id: the first-clear reward list sends these, 7.1: only the
     * `trial` ones, the Trounce Domains); `point` the entrance's scene point, named by it; `onMap` 1
     * when the map shows that point (a domain point not set to "Never"; from v7.1.21).
     */
    readonly domainEntries: {
        readonly columns: readonly ["type", "scene", "point", "picture", "onMap"];
        readonly text: readonly ["name"];
    };
    /** NPCs met (MetNpcIdListNotify ids 2-1,052); `character` set for playable characters (named by them). */
    readonly npcsMet: {
        readonly columns: readonly ["character"];
        readonly text: readonly ["name", "title"];
    };
    /** Natlan tribal chapters 1-18: `tribe` a tribes id, `chapter` the quest chapter. */
    readonly tribalChapters: {
        readonly columns: readonly ["tribe", "chapter", "quest"];
        readonly text: readonly ["number", "name"];
    };
    /** Natlan's tribes. */
    readonly tribes: {
        readonly columns: readonly ["icon"];
        readonly text: readonly ["name", "title"];
    };
    /** Events (NewActivity id = the activity id the server sends); `type` "sea_lamp"…; `watchers` its eventWatchers ids. */
    readonly events: {
        readonly columns: readonly ["type", "watchers"];
        readonly text: readonly ["name"];
    };
    /** An event's progress counters: `progress` the target; `name` the challenge text ({param0} placeholders as the game writes them). */
    readonly eventWatchers: {
        readonly columns: readonly ["progress", "reward"];
        readonly text: readonly ["name"];
    };
    /**
     * Monsters by monster id (what AllSeenMonsterNotify lists): `describe` the Archive's describe id (0 for
     * variants it doesn't list), `type` "ordinary"/"boss"…, `level` "boss"/"elite"/"" (the game's security
     * level), icon from the describe row; name = the Archive's name, else the monster's own.
     */
    readonly monsters: {
        readonly columns: readonly ["describe", "type", "level", "icon"];
        readonly text: readonly ["name"];
    };
    /**
     * World watchers (_WorldWatcherAllDataNotify): the memory book, Moon Night card and offering-quest goals,
     * `goal` the group the game rewards them in ("holiday_memory_book"…; "" for none).
     */
    readonly worldWatchers: {
        readonly columns: readonly ["progress", "reward", "goal"];
        readonly text: readonly ["name"];
    };
    /**
     * Adventure Rank levels 1-60 (PlayerLevelRewardUpdateNotify lists the claimed ones): EXP to the next
     * level, the reward id and its items as [item id, count, item id, count…].
     */
    readonly arLevels: {
        readonly columns: readonly ["exp", "reward", "items"];
        readonly text: readonly ["unlock"];
    };
    /**
     * Profile pictures (gi_player.profilePicture.id): the round icon ("" for none), and the character
     * (10000005) or outfit (200501) it comes with, 0 for the rest. Players who picked theirs before
     * pictures had ids still send only those two (profilePicture.avatarId, costumeId).
     */
    readonly profilePictures: {
        readonly columns: readonly ["icon", "look"];
        readonly text: readonly [];
    };
    /** Profile picture frames (gi_player.profilePicture.frameId): the sprite ("" unknown), the frame group. */
    readonly profileFrames: {
        readonly columns: readonly ["icon", "group"];
        readonly text: readonly [];
    };
    /** Music game songs (by song id): cover; name and the character it is about. */
    readonly musicSongs: {
        readonly columns: readonly ["icon"];
        readonly text: readonly ["name", "artist"];
    };
    /** Music game beatmaps (_MusicGameBookAllDataNotify `_beatmap_id`): song, difficulty 1-4, reward. */
    readonly musicBeatmaps: {
        readonly columns: readonly ["song", "difficulty", "reward"];
        readonly text: readonly [];
    };
    /** Flower-Feather Clan tasks (_FlowerLandReputationDataNotify task ids): group, quest; name and blurb. */
    readonly flowerLandTasks: {
        readonly columns: readonly ["group", "quest", "startQuest"];
        readonly text: readonly ["name", "description"];
    };
    /** Flower-Feather Clan task groups ("Selenic Chronicles: Part I"…): their tasks and reward. */
    readonly flowerLandGroups: {
        readonly columns: readonly ["tasks", "reward"];
        readonly text: readonly ["name"];
    };
};
export type CollectionSection = keyof typeof SECTIONS;
export declare const COLLECTION_SECTIONS: CollectionSection[];
/** A value in a row: numbers, names (enum values without their prefix, image names), lists of either. */
export type CollectionCell = number | string | number[] | string[];
/** [id, ...the section's columns] */
export type CollectionRow = [id: number, ...cells: CollectionCell[]];
/**
 * The topics: the chunks the sections are loaded in, by what one page needs. Every section is in exactly
 * one; a new topic needs src/collection-files.ts generated again (it lists the chunks).
 */
export declare const TOPICS: {
    readonly archive: readonly ["quests", "chapters", "weapons", "livingBeings", "materials", "books", "bookSeries", "tutorials", "viewpoints", "artifacts", "worldQuests"];
    readonly handbook: readonly ["handbookChapters", "handbookTargets"];
    readonly recipes: readonly ["recipes"];
    readonly aranara: readonly ["aranara"];
    readonly tcg: readonly ["tcgCharacters", "tcgCards", "tcgCardBacks", "tcgPlaymats", "tcgLevels", "tcgBosses"];
    readonly wardrobe: readonly ["outfits", "gliders", "weaponSkins", "weaponSkinGroups", "trails", "namecards"];
    readonly world: readonly ["cities", "areas", "offerings", "scenePoints", "worldWatchers"];
    readonly battlePass: readonly ["bpSchedules", "bpMissions", "bpLevels", "bpRewards"];
    readonly hangouts: readonly ["hangouts", "hangoutEndings", "hangoutCgs", "hangoutRewards"];
    readonly home: readonly ["blueprints", "furnitureSets", "furnishings", "potLevels", "realms", "companionRewards", "companions", "spincrystals"];
    readonly crafting: readonly ["crafting", "forging", "processing"];
    readonly domains: readonly ["domainEntries"];
    readonly npcs: readonly ["npcsMet"];
    readonly natlan: readonly ["tribalChapters", "tribes", "flowerLandTasks", "flowerLandGroups"];
    readonly events: readonly ["events", "eventWatchers"];
    readonly monsters: readonly ["monsters"];
    readonly player: readonly ["arLevels", "profilePictures", "profileFrames"];
    readonly music: readonly ["musicSongs", "musicBeatmaps"];
};
export type CollectionTopic = keyof typeof TOPICS;
export declare const COLLECTION_TOPICS: CollectionTopic[];
/** The sections of some topics. */
export type TopicSections<T extends CollectionTopic> = (typeof TOPICS)[T][number];
/** data/collections/<topic>.json: the rows of one topic's sections. */
export interface CollectionsFile {
    columns: {
        [S in CollectionSection]?: readonly string[];
    };
    sections: {
        [S in CollectionSection]?: CollectionRow[];
    };
}
/** data/text/collections/<topic>-<lang>.json: per section, id -> its text columns (a string when there is one). */
export interface CollectionTextFile {
    columns: {
        [S in CollectionSection]?: readonly string[];
    };
    sections: {
        [S in CollectionSection]?: Record<string, string | string[]>;
    };
}
/**
 * data/collections/summary.json: the counts a hub shows without loading the topics. `sections`: each
 * section's rows; `groups`: rows per value of one column (GROUP_BY: livingBeings by `category`, tcgCards
 * by `type`…), scenePoints per scene ("3") and per scene and kind ("3:waypoint"), areas per scene.
 */
export interface CollectionSummary {
    sections: {
        [S in CollectionSection]?: number;
    };
    groups: Record<string, Record<string, number>>;
}
type Columns<S extends CollectionSection> = (typeof SECTIONS)[S]['columns'][number];
type Texts<S extends CollectionSection> = (typeof SECTIONS)[S]['text'][number];
/** One row of a section as an object: `id` and its columns. */
export type CollectionEntry<S extends CollectionSection> = {
    id: number;
} & {
    [C in Columns<S>]: CollectionCell;
};
export type CollectionData = {
    [S in CollectionSection]: CollectionEntry<S>[];
};
export type CollectionTexts = {
    [S in CollectionSection]: ReadonlyMap<number, {
        [T in Texts<S>]: string;
    }>;
};
/** Decodes a collections file (what loadCollections does): the sections given, empty where it has none. */
export declare function decodeCollections(file: CollectionsFile, sections?: readonly CollectionSection[]): CollectionData;
/** Builds the maps from a text file (what collectionText does): the sections given, empty where it has none. */
export declare function decodeCollectionText(file: CollectionTextFile, sections?: readonly CollectionSection[]): CollectionTexts;
/** One file per topic, with that topic's sections (how the build writes them). */
export declare function splitCollections<F extends CollectionsFile | CollectionTextFile>(file: F): Record<CollectionTopic, F>;
/** Topic files back in one (sections in SECTIONS order). */
export declare function mergeCollections<F extends CollectionsFile | CollectionTextFile>(files: Iterable<F>): F;
/** The summary chunk's counts, from every topic's rows. */
export declare function summarizeCollections(file: CollectionsFile): CollectionSummary;
/**
 * The collections' rows (data/collections/<topic>.json, one chunk per topic): the sections of the topics
 * given, or of every topic.
 */
export declare function loadCollections(): Promise<CollectionData>;
export declare function loadCollections<T extends CollectionTopic>(topics: readonly T[]): Promise<Pick<CollectionData, TopicSections<T>>>;
/**
 * The collections' names in a language (data/text/collections/<topic>-<lang>.json, one chunk per topic
 * and language): the sections of the topics given, or of every topic. Unknown languages read English.
 */
export declare function collectionText(lang?: Language): Promise<CollectionTexts>;
export declare function collectionText<T extends CollectionTopic>(lang: Language, topics: readonly T[]): Promise<Pick<CollectionTexts, TopicSections<T>>>;
/** The counts a hub shows (data/collections/summary.json, its own small chunk). */
export declare const loadCollectionSummary: () => Promise<CollectionSummary>;
/** One Serenitea Pot song (a `spincrystals` row), typed. */
export interface Spincrystal {
    /** The BGM id (what HomeAllUnlockedBgmIdListNotify sends). */
    id: number;
    /** Its region: a cities id, or 99 for the songs the game files under no region. */
    city: number;
    /** "Radiant Spincrystal <number>"; null for the default songs and the six named crystals. */
    number: number | null;
    /** The item (a Radiant Spincrystal) that unlocks it; null for the default songs. */
    item: number | null;
    /** Unlocked from the start (no item). */
    isDefault: boolean;
    /** The game's sort key: higher first within a region. */
    order: number;
}
/** The `spincrystals` rows typed, in the game's order: by region (cities id ascending), then `order` high to low. */
export declare function spincrystals(data: Pick<CollectionData, 'spincrystals'>): Spincrystal[];
/**
 * The Radiant Spincrystal songs (the `home` topic's chunk), typed and in the game's order; names come
 * from `collectionText(lang, ['home'])` → `.spincrystals.get(id)?.name`.
 */
export declare function loadSpincrystals(): Promise<Spincrystal[]>;
export {};
