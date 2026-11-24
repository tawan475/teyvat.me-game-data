/**
 * Shapes of the compiled files in `data/`.
 *
 * The game data build writes them, the loaders in
 * `./index.ts` read them. Rows are tuples so the files, and the chunks a
 * bundler makes from them, stay small; each file names its tuple columns in
 * `columns` so it can be read without this file (other consumers read the
 * JSON directly).
 *
 * Changing a shape means changing the writer, the loader and this file
 * together, and only by appending: consumers pin a release, and stored data
 * (goals, marks) refers to these keys and ids. Apps see the decoded objects
 * from `./index.ts`.
 */
export type Element = 'Anemo' | 'Geo' | 'Electro' | 'Dendro' | 'Hydro' | 'Pyro' | 'Cryo';
export type WeaponType = 'sword' | 'claymore' | 'polearm' | 'catalyst' | 'bow';
/** A character's three talents, as GOOD names them. */
export type TalentSlot = 'auto' | 'skill' | 'burst';
/**
 * What a planner material is for, from the cost slot the game puts it in.
 *
 * - `mora`, `exp` (character EXP books), `ore` (weapon enhancement ores)
 * - `gem` ascension gems, `boss` normal boss drops, `local` local specialties,
 *   `common` common enemy drops (character ascension, talents, weapons)
 * - `book` talent books, `weekly` weekly boss drops, `crown` Crown of Insight
 * - `weapon` weapon domain materials, `elite` elite enemy drops (weapons)
 * - `currency` what conversions spend (Dream Solvent, Dust of Azoth); no cost
 *   table uses it
 */
export type MaterialKind = 'mora' | 'exp' | 'ore' | 'gem' | 'boss' | 'local' | 'common' | 'book' | 'weekly' | 'crown' | 'weapon' | 'elite' | 'currency';
export interface MetaFile {
    /** "7.1", from the dump commit's title. */
    gameVersion: string;
    /** The dump repository the data came from. */
    repo: string;
    sha: string;
    commitTitle: string;
    commitDate: string;
    /** When a build last changed something in data/ (ISO). */
    builtAt: string;
    /**
     * Release this data shipped in, `<gameVersion>.<n>+<sha8>` (semver; the git
     * tag is `v<gameVersion>.<n>`). Set only in release commits, the ones the
     * tags point at; absent on main between releases.
     */
    version?: string;
}
/** [id, goal, order, hidden, prevStage, primogems, progress, version, disused] */
export type AchievementRow = [
    id: number,
    goal: number,
    order: number,
    hidden: 0 | 1,
    prevStage: number,
    primogems: number,
    progress: number,
    version: string,
    disused: 0 | 1
];
export interface AchievementsFile {
    columns: string[];
    rows: AchievementRow[];
}
/** [id, order, icon] */
export type GoalRow = [id: number, order: number, icon: string];
export interface GoalsFile {
    columns: string[];
    rows: GoalRow[];
}
/**
 * Achievement and category names for one language (`data/text/<lang>.json`:
 * any of LANGUAGES; the other languages hold the same ids as the English
 * one, less any the game has no text for in that language).
 */
export interface TextFile {
    /** goal id -> name */
    goals: Record<string, string>;
    /** achievement id -> [title, description]; disused achievements without text are left out. */
    achievements: Record<string, [string, string]>;
}
/** [material id, count] */
export type Cost = [id: number, count: number];
/**
 * One ascension phase: the level cap once it is reached, and its cost.
 * Index 0 is the un-ascended state (cap 20, free).
 */
export type AscensionPhaseRow = [cap: number, mora: number, items: Cost[]];
/** The cost of reaching one talent level. Index L-1 is level L; index 0 (level 1) is free. */
export type TalentLevelRow = [mora: number, items: Cost[]];
/**
 * [key, id, rarity, element, weapon, ascension, normal, skill, burst, c3, c5]
 * — ascension..burst name tables; c3/c5 are the talent each of those
 * constellations raises by 3 ('' when it raises none: Aloy, Manekin).
 */
export type CharacterRow = [
    key: string,
    id: number,
    rarity: number,
    element: Element | '',
    weapon: WeaponType,
    ascension: string,
    normal: string,
    skill: string,
    burst: string,
    c3: TalentSlot | '',
    c5: TalentSlot | ''
];
/** [key, id, rarity, type, ascension] */
export type WeaponRow = [
    key: string,
    id: number,
    rarity: number,
    type: WeaponType,
    ascension: string
];
/** [id, key, name, rarity, kind, icon] */
export type MaterialRow = [
    id: number,
    key: string,
    name: string,
    rarity: number,
    kind: MaterialKind,
    icon: string
];
/**
 * Tiers of one material (lowest first), keyed by the lowest tier's GOOD key.
 * `craft[i]` is the mora to craft one of tier i+2 from three of tier i+1; empty
 * when the game has no recipe (Brilliant Diamond). `domain` and `weekdays`
 * (0 = Sunday, JS `getDay()`) are set for talent books and weapon materials.
 */
export type FamilyRow = [
    key: string,
    kind: MaterialKind,
    members: number[],
    craft: number[],
    domain: string,
    weekdays: number[]
];
/** Domain of Mastery (`talent` books) or Domain of Forgery (`weapon` materials). */
export type DomainKind = 'talent' | 'weapon';
/**
 * One tier (I, II, …) of a domain: the Adventure Rank it needs, the Original
 * Resin and Mora of a run, and the game's own preview of the lowest-tier
 * material's average per run (0 when it shows none). That preview counts only
 * the first of two rolls, so it is a cross-check for the hand-kept `drops.json`,
 * not the rate.
 */
export type DomainTierRow = [ar: number, resin: number, mora: number, preview: number];
/**
 * A talent book or weapon material domain entrance (`DungeonEntry`):
 * [entry id, kind, entrance name, family keys in the game's day order
 * (Mon/Thu, Tue/Fri, Wed/Sat; all three on Sunday), tiers lowest first].
 */
export type DomainRow = [
    entry: number,
    kind: DomainKind,
    name: string,
    families: string[],
    tiers: DomainTierRow[]
];
/**
 * A weekly boss: [its three materials (any of them converts into another for
 * Dream Solvent), Dream Solvent per conversion, boss name, the boss levels
 * that drop them as [Adventure Rank, boss level] (empty when the boss is not
 * a domain: Andrius scales with World Level)].
 */
export type WeeklyBossRow = [
    items: number[],
    solvent: number,
    name: string,
    tiers: [ar: number, level: number][]
];
/** Weapon EXP ore forging: [ore GOOD key, input GOOD key, inputs per ore, Mora per ore, seconds per ore]. */
export type ForgeRow = [ore: string, input: string, count: number, mora: number, seconds: number];
/** Artifact slots in GOOD's order (`slotKey`). */
export type ArtifactSlot = 'flower' | 'plume' | 'sands' | 'goblet' | 'circlet';
/**
 * A character's image names: [portrait, namecard banner, normal attack,
 * elemental skill, elemental burst, constellations C1-C6, wish splash art,
 * side icon]. '' where the game has none: the Traveler's portrait, splash
 * art and side icon (see `traveler` and `travelerArt`), the namecard of the
 * Traveler and Manekin(a). The last two columns were appended (absent in
 * files built before them).
 */
export type CharacterImagesRow = [
    icon: string,
    namecard: string,
    attack: string,
    skill: string,
    burst: string,
    constellations: string[],
    gacha?: string,
    side?: string
];
/**
 * `images.json`: the game's own names for every image the tracker shows
 * beyond materials and achievement categories, all from the dump. Consumers
 * load `https://static.nanoka.cc/assets/gi/<name>.webp` for each, or
 * gi-cdn.ley-courier.workers.dev's copy where that host lacks one (see `MissingImagesFile`
 * and `imageUrlOf`).
 */
export interface ImagesFile {
    columns: {
        characters: string[];
        weapons: ['icon', 'awaken'];
        artifacts: ArtifactSlot[];
    };
    /** GOOD key -> names; one entry per Traveler element. */
    characters: Record<string, CharacterImagesRow>;
    /** The Traveler's portrait by twin (its GOOD keys don't say which twin it is). */
    traveler: Record<'F' | 'M', string>;
    /** The Traveler's wish splash art and side icon by twin (appended; absent before). */
    travelerArt?: Record<'F' | 'M', [gacha: string, side: string]>;
    /**
     * Element -> its icon, the one the game shows beside the element's name in
     * text (appended, absent before; earlier releases named the elemental status
     * icons, `UI_Buff_Element_*`, which no image host serves).
     */
    elements?: Record<Element, string>;
    /** GOOD key -> [icon, ascended icon (the base icon when there is none)]. */
    weapons: Record<string, [icon: string, awaken: string]>;
    /** GOOD set key -> piece icon per slot ('' for slots the set lacks, as the Prayers sets). */
    artifacts: Record<string, [string, string, string, string, string]>;
    /** GOOD key -> icon of the few items the app shows without the material index (Mora, Primogem…). */
    items: Record<string, string>;
}
/**
 * `missing-images.json` (from the last image check): the image names
 * static.nanoka.cc did not serve when last checked, and the ones among them
 * that load from `https://gi-cdn.ley-courier.workers.dev/ui/<name>.webp` (which
 * publishes exactly this list). Consumers show initials for the rest instead of asking.
 * `names` and `hash` identify the checked set, so a test can tell when a
 * build added names nobody checked.
 */
export interface MissingImagesFile {
    /** URL prefix the names were checked against. */
    source: string;
    /** How many names were checked. */
    names: number;
    /** sha256 (hex, first 16) of the sorted checked names joined by "\n". */
    hash: string;
    missing: string[];
    /** Missing names gi-cdn.ley-courier.workers.dev serves (sorted; appended field, absent before). */
    hosted?: string[];
}
export interface PlannerFile {
    columns: {
        characters: string[];
        weapons: string[];
        materials: string[];
        families: string[];
        domains: string[];
        weeklyBosses: string[];
        forge: string[];
    };
    /** Highest level the planner plans to (levels 95/100 are not in the data). */
    levelCap: number;
    /** Item id of Mora. */
    mora: number;
    /** Mora spent per EXP point when levelling (a game rule, not in the dump). */
    moraPerExp: {
        character: number;
        weapon: number;
    };
    /** characterExp[L-1]: EXP from level L to L+1. */
    characterExp: number[];
    /** weaponExp[rarity-1][L-1]: EXP from level L to L+1. */
    weaponExp: number[][];
    /** artifactExp[rarity-1][L]: EXP from +L to +L+1 (from v7.1.11). */
    artifactExp?: number[][];
    /** friendshipExp[L-1]: friendship EXP from level L to L+1 (from v7.1.11). */
    friendshipExp?: number[];
    /** [item id, EXP it gives] */
    expItems: {
        character: Cost[];
        weapon: Cost[];
    };
    /** Ascension tables: `c<avatarPromoteId>` for characters, `w<weaponPromoteId>` for weapons. */
    ascensions: Record<string, AscensionPhaseRow[]>;
    /** Talent tables by proudSkillGroupId (identical tables share the lowest id). */
    talents: Record<string, TalentLevelRow[]>;
    characters: CharacterRow[];
    weapons: WeaponRow[];
    materials: MaterialRow[];
    families: FamilyRow[];
    /**
     * Adventure Rank each ascension phase needs (`requiredPlayerLevel`), index =
     * phase. Every table agrees, so there is one list per kind; 1-2 star weapons
     * stop earlier and use the start of `weapon`.
     */
    promoteAR: {
        character: number[];
        weapon: number[];
    };
    /** talentAscension[L-1]: the ascension phase talent level L needs (ProudSkill `breakLevel`). */
    talentAscension: number[];
    /** Talent book and weapon material domains. Every book/weapon family is in exactly one. */
    domains: DomainRow[];
    /** Weekly bosses, each with its Dream Solvent trio. */
    weeklyBosses: WeeklyBossRow[];
    /** Weekly materials no boss drops and no Dream Solvent recipe makes (GOOD keys). */
    unfarmable: string[];
    /** Billet trios that Dream Solvent converts: [item ids, solvent per conversion]. Not planner materials. */
    billets: [items: number[], solvent: number][];
    /** GOOD keys of the conversion currencies. */
    items: {
        dreamSolvent: string;
        dustOfAzoth: string;
    };
    /**
     * Dust of Azoth gem conversion: dust per converted gem by tier (lowest
     * first), and the gem families that convert into each other (all but
     * Brilliant Diamond).
     */
    azoth: {
        dust: number[];
        families: string[];
    };
    /** Weapon EXP ore recipes at the blacksmith (single-input ones). */
    forge: ForgeRow[];
    /** Weapon EXP a weapon gives when fed to another, by rarity (index rarity-1), before its own levels. */
    weaponBaseExp: number[];
    /**
     * Original Resin: its GOOD key, the items that hold resin as [GOOD key,
     * resin each], Condensed Resin as [GOOD key, most held], and the resin a
     * Ley Line Outcrop takes.
     */
    resin: {
        original: string;
        items: [key: string, resin: number][];
        condensed: [key: string, max: number];
        leyLine: number;
    };
    /** Utility passives that change what goals cost. */
    passives: {
        /** Weapon ascension Mora: [character key, weapon types, share saved (0.5)]. */
        ascensionMora: [character: string, types: WeaponType[], saved: number][];
        /**
         * Crafting: [character key, family kind crafted, 'double' (the product) or
         * 'refund' (of the inputs), chance, share (1 = one more product; 0.33 =
         * a third of the inputs)].
         */
        crafting: [
            character: string,
            kind: MaterialKind,
            effect: 'double' | 'refund',
            chance: number,
            share: number
        ][];
    };
}
/** A region: [the game's city id (CityConfigData `cityId`), its name]. */
export type RegionRow = [id: number, name: string];
/**
 * A material family as farming lists it: its GOOD keys, lowest tier first
 * (the first is the family's key in planner.json).
 */
export type FamilyKeys = string[];
/**
 * A normal boss (40 resin): [Adventurer Handbook id (0 when hand-kept), the handbook's name, the Adventure Rank from which
 * the handbook marks it on the map (0 when a quest unlocks it instead), its
 * boss materials (GOOD keys), the Ascension Gem families it drops, the names
 * of its monsters].
 */
export type NormalBossRow = [
    id: number,
    name: string,
    ar: number,
    drops: string[],
    gems: FamilyKeys[],
    monsters: string[]
];
/** The Adventurer Handbook's enemy category: `common` or `elite` enemies. */
export type EnemyCategory = 'common' | 'elite';
/**
 * An enemy group from the Adventurer Handbook: [handbook id (0 when
 * hand-kept), name ("Slime", "Hilichurl Shooter"), category, the common drop
 * families and the elite drop families it previews, the names of its
 * monsters].
 */
export type EnemyRow = [
    id: number,
    name: string,
    category: EnemyCategory,
    common: FamilyKeys[],
    elite: FamilyKeys[],
    monsters: string[]
];
/**
 * A local specialty: [GOOD key, region id (`regions`; 0 when unknown), the
 * areas its in-game source text names that are game area names (sub-areas
 * such as "Wolvendom"; may be empty), that source text as the game writes it].
 */
export type LocalRow = [key: string, region: number, areas: string[], hints: string[]];
/**
 * An artifact domain entrance (20 resin): [DungeonEntry id, the entrance's
 * name as the map shows it ("Midsummer Courtyard"), region id (`regions`; 0
 * when unknown), the Adventure Rank of its first tier, Original Resin a run
 * costs, the artifact sets (GOOD keys) it drops at the highest rarity any
 * domain drops them, highest rarity first, then by set id, and that rarity
 * per set].
 */
export type ArtifactDomainRow = [
    id: number,
    name: string,
    region: number,
    ar: number,
    resin: number,
    sets: string[],
    rarities: number[]
];
/**
 * `farming.json`: who and where to farm what planner materials don't say by
 * themselves (talent and weapon domains, weekly bosses, ley lines are in
 * `planner.json`): normal bosses with their boss materials and gems, enemy
 * groups with their common and elite drops, local specialties with their
 * region, artifact domains with their sets. From the Adventurer Handbook
 * (`InvestigationMonsterConfigData` and its reward previews), the items' own
 * source text and the artifact domains' entrances and reward previews, plus
 * a hand-kept list for what those lack.
 */
export interface FarmingFile {
    columns: {
        regions: string[];
        bosses: string[];
        enemies: string[];
        local: string[];
        /** Absent in files built before artifact domains. */
        artifactDomains?: string[];
    };
    /** Regions local specialties and artifact domains are in, by id (the game's order). */
    regions: RegionRow[];
    bosses: NormalBossRow[];
    enemies: EnemyRow[];
    local: LocalRow[];
    /** Artifact domain entrances, by DungeonEntry id (absent in files built before them). */
    artifactDomains?: ArtifactDomainRow[];
}
/**
 * Every material the tracker can show, by GOOD key: the item id when its icon
 * is `UI_ItemIcon_<id>`, else [id, n] for icon `UI_ItemIcon_<n>`, else
 * [id, icon name].
 */
export type MaterialIndexEntry = number | [id: number, icon: number | string];
export interface MaterialIndexFile {
    materials: Record<string, MaterialIndexEntry>;
    /**
     * The rarity of every key, one digit per key of `materials` with the keys
     * in UTF-16 code unit order (`Object.keys(materials).sort()`, `indexKeys`):
     * 1-5, from MaterialExcelConfigData `rankLevel`. Items whose `rankLevel`
     * the table leaves out (local specialties, Apple, most quest items) read 1,
     * as yatta gives the local specialties (planner.json keeps their raw 0).
     * 0: not known (a key kept from a dump before rarities were compiled).
     * Appended; absent in files built before it.
     */
    rarity?: string;
}
/**
 * `text/materials-<lang>.json`: the name of every key of `materials.json` as
 * the game writes it (TextMap_MediumEN, the name its GOOD key was made from:
 * "Hero's Wit" for `HerosWit`; in Chinese the same item's text). `names[i]`
 * belongs to the i-th key of `materials` in UTF-16 code unit order (as
 * `rarity`), so it is read together with the `materials.json` of the same
 * release; '' when not known. Its own file so only pages that show names
 * load it.
 */
export interface MaterialTextFile {
    names: string[];
}
/**
 * `text/material-details/<shard>-<lang>.json`: what the game's item detail
 * panel shows under a material's name, for the keys of `materials.json`
 * whose `materialDetailShard` (src/material-details.ts) is `<shard>`, by
 * GOOD key: [type line, description, sources?]. The description keeps the
 * game's line breaks (newlines) and colour spans (`<color=#RRGGBB>…</color>`,
 * the only markup left); type and sources are plain text. `sources` is left
 * out when the game lists none. A language leaves out a key whose
 * description it has no text for (consumers read English then); keys
 * without any text in English are in no file.
 */
export interface MaterialDetailFile {
    columns: {
        details: ['type', 'description', 'sources'];
    };
    details: Record<string, [type: string, description: string, sources?: string[]]>;
}
/** A talent's or constellation's name and description. */
export type DetailText = [name: string, description: string];
/**
 * `text/details/<shard>-<lang>.json`: what the game says a character's
 * talents and constellations, a weapon's passive and an artifact set's bonuses
 * do, for the keys whose `detailShard` (src/details.ts) is `<shard>`, by GOOD
 * key. Descriptions keep the game's line breaks and colour spans like
 * `MaterialDetailFile`; names are plain text.
 *
 * - `characters`: [normal attack, skill, burst] and C1-C6 (empty for
 *   Manekin(a), who has none), each [name, description].
 * - `weapons`: the passive's name and its description at refinements 1-5
 *   (only R1 for the few that can't be refined); weapons without a passive
 *   (1-2 stars) are in no file.
 * - `sets`: each bonus as [pieces needed, description], fewest pieces first;
 *   the bonus has the set's name.
 *
 * A language leaves out a key it lacks any of the text for (consumers read
 * English then).
 */
export interface DetailFile {
    columns: {
        characters: ['talents', 'constellations', 'attributes'];
        weapons: ['name', 'refinements', 'lore'];
        sets: ['bonuses', 'lore'];
    };
    /** `attributes`: per talent (as `talents`), the game's Skill Attributes rows. */
    characters: Record<string, [
        talents: DetailText[],
        constellations: DetailText[],
        attributes?: DetailAttribute[][]
    ]>;
    /** `lore`: the weapon's own description ('' when it has none). */
    weapons: Record<string, [name: string, refinements: string[], lore?: string]>;
    /** `lore`: each piece's description, in ArtifactSlot order ('' for a slot without a piece). */
    sets: Record<string, [bonuses: [pieces: number, description: string][], lore?: string[]]>;
}
/**
 * One Skill Attributes row: its label and its value at talent levels 1-15, or
 * one value when every level shows the same (a cooldown, a duration).
 */
export type DetailAttribute = [label: string, values: string[]];
/** A profile text in one language; null where the language has none (consumers read English's). */
export type ProfileText = string | null;
/**
 * One story of a character's profile: [title, text, friendship level that
 * unlocks it (0: none; open from the start or by a quest alone), the game's
 * unlock lines ("Unlocks at Friendship Lv. 4", 'Complete "…"')].
 */
export type ProfileStoryRow = [
    title: ProfileText,
    text: ProfileText,
    friendship: number,
    unlock: ProfileText[]
];
/**
 * `text/profiles/<shard>-<lang>.json`: a character's profile page (the
 * game's Profile tab: FetterInfo and FetterStory), for the keys whose
 * `profileShard` (src/profiles.ts) is `<shard>`, by GOOD key; the Traveler
 * under `TravelerF` (Lumine) and `TravelerM` (Aether), the same for every
 * element. Descriptions and story texts keep the game's line breaks and colour
 * spans like `MaterialDetailFile`; the rest is plain text. '' where the game
 * has no text (the Traveler's title), null where only this language lacks it.
 * Stories are in the game's order; the ones the game marks "not yet
 * available" are left out.
 */
export interface ProfileFile {
    columns: {
        characters: [
            'title',
            'birthday',
            'affiliation',
            'vision',
            'constellation',
            'description',
            'voice',
            'stories'
        ];
    };
    characters: Record<string, [
        title: ProfileText,
        /** [month, day]; null for the Traveler and Manekin(a). */
        birthday: [month: number, day: number] | null,
        affiliation: ProfileText,
        vision: ProfileText,
        constellation: ProfileText,
        description: ProfileText,
        /** English, Chinese, Japanese, Korean voice actors. */
        voice: [en: ProfileText, zh: ProfileText, ja: ProfileText, ko: ProfileText],
        stories: ProfileStoryRow[]
    ]>;
}
/**
 * `text/artifacts-<lang>.json`: the name of each artifact piece as the game
 * writes it ("Witch's Flower of Blaze"), by GOOD set key like
 * `ImagesFile.artifacts`: the same sets, the same slot order (flower, plume,
 * sands, goblet, circlet, as `ImagesFile.columns.artifacts`), so a set's
 * names line up with its piece icons. Each name is the highest-rarity piece's
 * (the icon is the same for every rarity); '' where the set has no such piece
 * (the Prayers sets are circlets only). Its own file so only pages that show
 * names load it.
 */
export interface ArtifactTextFile {
    columns: {
        pieces: ArtifactSlot[];
    };
    /** GOOD set key -> piece name per slot. */
    pieces: Record<string, [string, string, string, string, string]>;
}
/**
 * `text/names-<lang>.json`: game names in one language (`en`, `zh-CN`,
 * `zh-TW`), each section keyed by a stable id or key the other files use.
 * Every name is the game's own text for exactly the table row the English
 * data names (the build renders the same text hashes in every language and
 * checks that the English rendering equals the English already in
 * `planner.json`, `farming.json` and `bag.json`), with markup stripped
 * (colour tags, gendered variants, `{NICKNAME}`, line breaks). A translated file
 * leaves out a key whose text the game lacks in that language (consumers fall
 * back to English then); its key set otherwise equals the English one. Appended
 * sections may come later; GOOD keys are always made from English alone.
 */
export interface NamesFile {
    /** Character GOOD key -> name; every `Traveler<Element>` key and the plain `Traveler`. */
    characters: Record<string, string>;
    /** Weapon GOOD key -> name. */
    weapons: Record<string, string>;
    /** Artifact set GOOD key -> the set's name. */
    sets: Record<string, string>;
    /** Stat key (GOOD's `critRate_`, `hp_`…, see `StatKey`) -> the stat's name ("CRIT Rate"; "HP" for `hp_` too). */
    stats: Record<string, string>;
    /** Element in lower case (`pyro` … `geo`) -> its name ("Pyro"). */
    elements: Record<string, string>;
    /** Weapon type (`sword`, `claymore`, `polearm`, `catalyst`, `bow`) -> its name. */
    weaponTypes: Record<string, string>;
    /** Inventory tab key (`BagTab`) -> its title. */
    bagTabs: Record<string, string>;
    /** Region (CityConfigData city id, as `farming.json` `regions`) -> its name. */
    regions: Record<string, string>;
    /** Normal boss (Adventurer Handbook id, as `farming.json` `bosses`) -> its name. */
    bosses: Record<string, string>;
    /** Enemy group (Adventurer Handbook id, as `farming.json` `enemies`) -> its name. */
    enemies: Record<string, string>;
    /** Monster name in English (as `farming.json` bosses' and enemies' `monsters`) -> its name. */
    monsters: Record<string, string>;
    /** Area name in English (local specialties' `areas`) -> its name. */
    areas: Record<string, string>;
    /** Source text in English (local specialties' `hints`) -> that text. */
    hints: Record<string, string>;
    /** Artifact domain entrance (DungeonEntry id, as `farming.json` `artifactDomains`) -> its name. */
    artifactDomains: Record<string, string>;
    /** Talent book / weapon material family key -> the name of its domain entrance (`planner.json` `domains`). */
    domains: Record<string, string>;
    /** Weekly boss (the GOOD key of its lowest-id material, `WeeklyBoss.key`) -> its name. */
    weeklyBosses: Record<string, string>;
}
/**
 * `catalog.json`: what a GOOD file doesn't say about a key, for every
 * character and weapon the planner knows (from `planner.json`; weapons' `id`
 * and `maxLevel` were appended later), plus the
 * element-less `Traveler` irminsul exports before the Traveler resonates
 * with a Statue. Small, so apps import it synchronously.
 */
/** A character model's height class, from the game's avatar body type. */
export type BodyType = 'tall' | 'medium' | 'short';
/** A character model's gender, from the game's avatar body type. */
export type ModelGender = 'f' | 'm';
/**
 * What a character's kit does for a team (a list kept by hand,
 * not from the game). Append-only: `healer` restores other party members' HP,
 * `shielder` gives the party a shield, `mainDps` deals its damage on the field,
 * `subDps` keeps dealing it (or applying its element) off the field, `support`
 * strengthens the party, weakens or gathers opponents, or restores Energy.
 */
export declare const ROLE_TAGS: readonly ["healer", "shielder", "mainDps", "subDps", "support"];
export type RoleTag = (typeof ROLE_TAGS)[number];
export interface CatalogFile {
    columns: {
        characters: ['rarity', 'element', 'weapon', 'region', 'body', 'gender', 'roles'];
        weapons: ['rarity', 'type', 'id', 'maxLevel'];
    };
    /**
     * GOOD key -> [rarity, element ('' when it changes: Traveler, Manekin(a)),
     * weapon type, the region it is from (CityConfigData id 1-8; 0: none, as
     * for the Traveler; absent in data before v7.1.30), the model's height
     * class, the model's gender ('' for the Traveler, who is either) and the
     * role tags (the last three absent in data before v7.2.9)].
     */
    characters: Record<string, [
        rarity: number,
        element: Element | '',
        weapon: WeaponType,
        region?: number,
        body?: BodyType | '',
        gender?: ModelGender | '',
        roles?: RoleTag[]
    ]>;
    /**
     * GOOD key -> [rarity, weapon type, item id (newer weapons have higher ids
     * within a type), highest level (90; 70 for 1-2 star weapons)].
     */
    weapons: Record<string, [rarity: number, type: WeaponType, id: number, maxLevel: number]>;
}
/**
 * The in-game Inventory tabs, in the game's order. Materials sit in the six
 * middle ones; weapon enhancement ores sit with the weapons and the
 * Sanctifying items with the artifacts.
 */
export type BagTab = 'weapon' | 'artifact' | 'development' | 'food' | 'material' | 'gadget' | 'quest' | 'precious' | 'furnishing';
/**
 * An Inventory tab: [key, the client's page id (the ManualTextMap `textMapId`
 * of its title, e.g. ITEM_AVATAR), its English title, the item ids of the
 * material index's keys it holds, in the game's default order].
 */
export type BagTabRow = [key: BagTab, page: string, name: string, items: number[]];
/**
 * `bag.json`: the Inventory as the game shows it. Tabs come from the client's
 * page titles; which tab holds a material follows its `materialType`; the
 * default order is the game's sort: the item's
 * `rank` ascending, then rarity descending, then item id. Items are listed
 * by the item id `materials.json` gives their GOOD key; keys in no tab
 * (currencies, garden seeds, card game items, keys no longer in the game)
 * are in none.
 */
export interface BagFile {
    columns: {
        tabs: ['key', 'page', 'name', 'items'];
    };
    tabs: BagTabRow[];
    /** Artifact set GOOD key -> set id, for artifact order ties. */
    artifactSets: Record<string, number>;
}
/**
 * A stat, by GOOD's names (`hp`, `hp_`, `atk`, `atk_`, `def`, `def_`,
 * `eleMas`, `enerRech_`, `critRate_`, `critDMG_`, `heal_`, `physical_dmg_`,
 * `<element>_dmg_`), plus the ones GOOD doesn't name: `baseHp`, `baseAtk`,
 * `baseDef` (added to the base that percentages scale), `dmg_` (all DMG),
 * `shield_` (shield strength), `incHeal_` (incoming healing),
 * `<element>_res_` and `physical_res_`.
 */
export type StatKey = string;
/** Stats as the game stores them: fractions for percentages (0.311 is 31.1%), flat values otherwise. */
export type StatValues = Record<StatKey, number>;
/**
 * A character's stats: [HP, ATK and DEF at level 1 before ascension, the
 * growth curve of each, ascension table (`ascensions` key), the base stats
 * every character starts with (CRIT Rate 5%, CRIT DMG 50%, Energy Recharge
 * 100%; Elemental Mastery for a few)].
 */
export type CharacterStatsRow = [
    hp: number,
    atk: number,
    def: number,
    curves: [hp: string, atk: string, def: string],
    ascension: string,
    base: StatValues
];
/** A weapon stat: [stat, its value at level 1, growth curve]. */
export type WeaponStatRow = [stat: StatKey, base: number, curve: string];
/**
 * A weapon's stats: [base ATK (`baseAtk`), the substat (null for 1-2 star
 * weapons), ascension table (`ascensions` key), refinement table
 * (`refinements` key; '' when the passive adds no stat by itself)].
 */
export type WeaponStatsRow = [
    main: WeaponStatRow,
    sub: WeaponStatRow | null,
    ascension: string,
    refinement: string
];
/**
 * `stats.json`: what the in-game character panel adds up, without team
 * buffs: character and weapon base stats by level and ascension, the
 * always-on stats of weapon passives and artifact set bonuses, and artifact
 * main stat and substat roll values.
 */
export interface StatsFile {
    columns: {
        characters: string[];
        weapons: string[];
        weaponStat: string[];
    };
    /** Highest level the curves cover. */
    maxLevel: number;
    /** Growth curve name -> multiplier at each level (index L-1), characters' and weapons'. */
    curves: Record<string, number[]>;
    /** GOOD key -> stats; one entry per Traveler element (all alike). */
    characters: Record<string, CharacterStatsRow>;
    /**
     * Ascension tables, `c<avatarPromoteId>` and `w<weaponPromoteId>` (identical
     * tables share the lowest key): what each phase adds (index = phase).
     */
    ascensions: Record<string, StatValues[]>;
    /** GOOD key -> stats. */
    weapons: Record<string, WeaponStatsRow>;
    /**
     * Weapon passives (by EquipAffix id) -> the stats they always add, per
     * refinement (index R-1): e.g. Staff of Homa's HP%. Conditional effects
     * are not stats and are left out.
     */
    refinements: Record<string, StatValues[]>;
    artifacts: {
        /** Rarity -> main stat -> value at each artifact level (index = level, 0 to 4 x rarity). */
        main: Record<string, Record<StatKey, number[]>>;
        /** Rarity -> substat -> what one roll can add, lowest first. */
        sub: Record<string, Record<StatKey, number[]>>;
        /** Set GOOD key -> [pieces needed, the stats that bonus always adds] (bonuses that add none left out). */
        sets: Record<string, [pieces: number, stats: StatValues][]>;
    };
}
/**
 * An anecdote (the game's "Travel Accounts" side stories): [id (the server's
 * anecdote id), area (`areas` id), main NPC (`npcs` id), series (anecdotes
 * of one storyline share it; usually id / 100), hidden (a surprise
 * encounter: never listed ahead or wishable), variantOf (the anecdote this
 * one is another version of, which a checklist counts once; 0 for none),
 * prerequisite (the anecdote that must be done first; 0 for none),
 * repeatable (done again and again until the follow-up unlocks), version
 * (the game version it first appeared in)].
 */
export type AnecdoteRow = [
    id: number,
    area: number,
    npc: number,
    series: number,
    hidden: 0 | 1,
    variantOf: number,
    prerequisite: number,
    repeatable: 0 | 1,
    version: string
];
/** An Anecdotes tab: [area id, its place among the tabs (1 first; by area id: the table has no order of its own)]. */
export type AnecdoteAreaRow = [id: number, order: number];
/** An anecdote NPC: [npc id (the 98xx ids of AnecdoteExtra), the game's sort order]. */
export type AnecdoteNpcRow = [id: number, order: number];
/**
 * `anecdotes.json`: every anecdote with text (rows without a title are left
 * out: unreleased), by id; the areas (the book's tabs) and NPCs; the reward
 * track. Names and texts are in `text/anecdotes-<lang>.json`.
 */
export interface AnecdotesFile {
    columns: {
        anecdotes: string[];
        areas: string[];
        npcs: string[];
    };
    constants: {
        /** Recorded anecdotes ("stamps") per reward. */
        rewardEvery: number;
        /** Primogems in each reward. */
        rewardPrimogems: number;
        /** Hours between two wishes (choosing whom to meet next). */
        wishCooldownHours: number;
    };
    areas: AnecdoteAreaRow[];
    npcs: AnecdoteNpcRow[];
    anecdotes: AnecdoteRow[];
}
/**
 * `text/anecdotes-<lang>.json`: area and NPC names, and per anecdote [title
 * ("Noelle: Bladework", the main NPC's name first, as the game writes it),
 * summary (what happened, shown once done), hint (the teaser shown before;
 * '' for nearly every hidden one)]. Text is as the game writes it, markup (`<color=…>`)
 * and `\n` included.
 */
export interface AnecdoteTextFile {
    columns: {
        anecdotes: ['title', 'summary', 'hint'];
    };
    areas: Record<string, string>;
    npcs: Record<string, string>;
    anecdotes: Record<string, [title: string, summary: string, hint: string]>;
}
/**
 * An enemy of a lineup: [MonsterDescribe id (see EndgameFile `monsters`), level; 0 = the chamber's
 * or act's, HP with 1 player (absent when unknown)]. HP = the spawned entry's hpBase × its HP curve
 * at the level × (1 + the Abyss floor's HP bonus).
 */
export type LineupEnemy = [describe: number, level: number, hp?: number];
/** A Spiral Abyss chamber: [chamber 1-3, monster level, enemies of each half (first, second)]. */
export type AbyssChamberRow = [chamber: number, level: number, halves: LineupEnemy[][]];
/** A Spiral Abyss floor of a period: [floor 9-12, Ley Line Disorder text keys, chambers]. */
export type AbyssFloorRow = [floor: number, disorders: number[], chambers: AbyssChamberRow[]];
/**
 * A Spiral Abyss period (TowerSchedule): [schedule id, start, end (the game's
 * server time, "YYYY-MM-DD hh:mm:ss"), the blessing's icon, Abyss Corridor
 * floors 9-12]. Text: `abyss.<id>.name` / `.desc` (the Blessing of the Abyssal Moon).
 */
export type AbyssPeriodRow = [
    id: number,
    start: string,
    end: string,
    icon: string,
    floors: AbyssFloorRow[]
];
/**
 * An Imaginarium Theater act: [act number, monster level (as the game shows it, from v7.1.40:
 * RoleCombatFightRule `monsterLevel` + 1), the RoleCombatLevel ids it draws from (one is picked
 * per run; `theaterLevels`), HP with 1 player of each lineup's enemies (in `levels` order; the
 * hardest difficulty only, when the season's multiplier is known; appended in v7.1.40)].
 */
export type TheaterActRow = [act: number, level: number, levels: number[], hp?: number[][]];
/** A Theater difficulty of a season: [difficulty 1-…, acts, extra acts (the hardest's own bouts)]. */
export type TheaterDifficultyRow = [
    difficulty: number,
    acts: TheaterActRow[],
    extra: TheaterActRow[]
];
/**
 * An Imaginarium Theater season (RoleCombatSchedule): [schedule id, start,
 * end, the season's elements ("Pyro"…), opening characters, special guest
 * stars (GOOD keys), difficulties].
 */
export type TheaterSeasonRow = [
    id: number,
    start: string,
    end: string,
    elements: string[],
    opening: string[],
    guests: string[],
    difficulties: TheaterDifficultyRow[]
];
/** A Theater act's lineup (RoleCombatLevel): [level id, enemies]. Text: `theater.<id>.name` / `.desc`. */
export type TheaterLevelRow = [id: number, enemies: LineupEnemy[]];
/**
 * A Stygian Onslaught difficulty of a season: [difficulty (LeyLineDifficulty
 * id; text `stygianDifficulty.<id>`), monster level, its bosses (`stygianBosses`)].
 */
/**
 * `hp`: each boss's HP with 1 player, in `bosses` order (0 unknown; absent in older files): its
 * Stygian entry's hpBase × HP curve × the difficulty's multiplier. `beforeBonus` (appended in
 * v7.1.39): 1 where Fearless/Dire's per-boss bonus is unknown, so `hp` is before it.
 */
export type StygianDifficultyRow = [
    difficulty: number,
    level: number,
    bosses: number[],
    hp?: number[],
    beforeBonus?: number[]
];
/** A Stygian Onslaught season (LeyLineChallenge): [schedule id, start, end, difficulties]. Text: `stygian.<id>.name` / `.desc`. */
export type StygianSeasonRow = [
    id: number,
    start: string,
    end: string,
    difficulties: StygianDifficultyRow[]
];
/**
 * A Stygian Onslaught boss as one difficulty band fights it (LeyLineLevelConfig):
 * [id, the monster's icon, its MonsterDescribe id (0 when the icon names none),
 * how many mechanics, how many recommendations]. Text: `stygianBoss.<id>.name`,
 * `.desc`, `.mechanic.<i>.name` / `.text`, `.recommend.<i>`.
 */
export type StygianBossRow = [
    id: number,
    icon: string,
    describe: number,
    mechanics: number,
    recommendations: number,
    /** The boss's own art (a UI_Img_LeyLineChallenge_* picture), '' when none; appended in v7.1.37. */
    art?: string
];
/**
 * A monster an endgame lineup names: [MonsterDescribe id, icon, its Living Beings entry: the
 * archive's, else (from v7.1.39) its own in enemies.json `endgame` (id = the kind's), 0 = none].
 * Text: `monster.<id>`.
 */
export type EndgameMonsterRow = [id: number, icon: string, codex: number];
/**
 * `endgame.json`: Spiral Abyss periods, Imaginarium Theater and Stygian
 * Onslaught seasons as the game client lists them, oldest first (test and
 * placeholder schedules left out). Dates are the game's own strings, in
 * server time. Text is in `text/endgame-<lang>.json`.
 */
export interface EndgameFile {
    columns: Record<string, string[]>;
    abyss: AbyssPeriodRow[];
    theater: TheaterSeasonRow[];
    theaterLevels: TheaterLevelRow[];
    stygian: StygianSeasonRow[];
    stygianBosses: StygianBossRow[];
    monsters: EndgameMonsterRow[];
    /**
     * Icons the texts show inline as `{SPRITE_PRESET#<id>}` (SpriteTag): [id, image name].
     * Their names, for when the image can't show, are text `sprite.<id>`.
     */
    sprites: [id: number, icon: string][];
    /** The Lunar Arcana, in the game's order (I … XXII); appended in v7.2.7. */
    arcana?: ArcanumRow[];
}
/**
 * A Lunar Arcanum (RoleCombatTarotCard, the Theater's Lunar Mode cards): [its id ("LOVERS"),
 * its number (1-based, the game's order), card art (`UI_RoleCombat_Tarot_06`; the framed
 * picture is the same name + `_1`)]. Text: `arcanum.<id>.name` ("Lunar Arcanum VI: The
 * Lovers"), `.title` ("The Lovers"), `.verse` (lines kept).
 */
export type ArcanumRow = [id: string, number: number, icon: string];
/**
 * `text/endgame-<lang>.json`: every endgame text by key (`abyss.<id>.name`,
 * `disorder.<id>`, `theater.<id>.name`, `stygianBoss.<id>.mechanic.0.text`,
 * `monster.<describe id>`…); descriptions keep line breaks and colour spans.
 * A key a language lacks is left out (read English's).
 */
export type EndgameTextFile = Record<string, string>;
/** Living Beings categories, the game's order (CODEX_SUBTYPE_*). */
export type EnemyFaction = 'elemental' | 'hilichurl' | 'abyss' | 'fatui' | 'automaton' | 'human' | 'beast' | 'boss' | 'aviary' | 'animal' | 'fish' | 'critter';
/**
 * One monster's stats (MonsterExcelConfigData): [monster id, base HP, its
 * growth curve, base ATK, curve, base DEF, curve, Elemental Mastery,
 * multiplayer table id (`multiplayer`), RES: Pyro, Hydro, Dendro, Electro,
 * Anemo, Cryo, Geo, Physical (0.1 = 10%)]. A stat at level L = base × curve[L-1].
 */
export type EnemyStatsRow = [
    monster: number,
    hp: number,
    hpCurve: string,
    atk: number,
    atkCurve: string,
    def: number,
    defCurve: string,
    em: number,
    multiplayer: number,
    res: number[]
];
/**
 * A Living Beings entry (AnimalCodex): [codex id, category, MonsterDescribe or
 * AnimalDescribe id, icon, the game's sort order, stats (0 for wildlife),
 * variants (other monsters of the entry with other stats), drops (material
 * keys from the Adventurer Handbook's previews)]. Names: `text/enemies-<lang>.json`.
 */
export type LivingBeingRow = [
    id: number,
    faction: EnemyFaction,
    describe: number,
    icon: string,
    order: number,
    stats: EnemyStatsRow | 0,
    variants: EnemyStatsRow[],
    drops: string[],
    /**
     * The versions the endgame spawns (appended in v7.1.41, only when one exists): the Spiral
     * Abyss's (0 = the same stats as `stats`) and the Stygian Onslaught's (0 = none).
     */
    abyss?: EnemyStatsRow | 0,
    stygian?: EnemyStatsRow | 0
];
/** `enemies.json`: the Living Beings archive with each monster's stats. */
export interface EnemiesFile {
    columns: Record<string, string[]>;
    /** Growth curves by name (GROW_CURVE_HP…), the multiplier at levels 1-200. */
    curves: Record<string, number[]>;
    /** Multiplayer tables by id: HP and ATK bonus with 2, 3 and 4 players (0.5 = +50%). */
    multiplayer: Record<string, [hp: number[], atk: number[]]>;
    enemies: LivingBeingRow[];
    /**
     * Kinds an endgame lineup names that the archive has no entry for, as entries of their own
     * (id = the MonsterDescribe id; category guessed from neighbouring kinds). Not part of the
     * archive list; names in the same text files. Appended in v7.1.39.
     */
    endgame?: LivingBeingRow[];
    /** The Local Legends in the wiki's order by region (appended in v7.1.43). */
    legends?: LocalLegendRow[];
    /** The monster level at each World Level 1..n, WorldLevel's (appended in v7.1.45). */
    worldLevels?: number[];
}
/**
 * A Local Legend: [id (its defeat achievement's, else its first monster's), region
 * (CityConfigData id), the stats of each monster fought, each one's picture, its defeat
 * achievements (the first is the defeat itself; none from Luna I on)]. Names, subtitles and
 * descriptions: `text/enemies-<lang>.json` `legends`. HP at a level is `statsAt` as for any
 * monster; the level they fight at is src/enemies.ts `localLegendLevel`.
 */
export type LocalLegendRow = [
    id: number,
    /** 0: a LocalLegend row the override doesn't place yet. */
    region: number,
    monsters: EnemyStatsRow[],
    icons: string[],
    achievements: number[]
];
/** `text/enemies-<lang>.json`: entry names and special names by codex id. */
export interface EnemyTextFile {
    names: Record<string, string>;
    /** The names the game gives individual monsters of the kind (MonsterSpecialName). */
    special: Record<string, string[]>;
    /** Local Legends by id: name, subtitle ('' none), description ('' none; line breaks, colour spans). Appended in v7.1.43. */
    legends?: Record<string, [name: string, subtitle: string, description: string]>;
}
/** `text/enemy-descriptions-<lang>.json`: each entry's archive text by codex id (line breaks, colour spans). */
export type EnemyDescriptionFile = Record<string, string>;
