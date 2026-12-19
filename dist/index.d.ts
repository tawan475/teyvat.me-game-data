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
import type { AnecdotesFile, AnecdoteTextFile, ArtifactSlot, ArtifactTextFile, MaterialIndexFile, MaterialTextFile, MetaFile, NamesFile } from './format.ts';
import type { ImageCoverage } from './image-url.ts';
import { type Language } from './language.ts';
export type { ImageCoverage } from './image-url.ts';
export type { ArtifactSlot, DomainKind, Element, MaterialKind, MetaFile, NamesFile, TalentSlot, WeaponType, } from './format.ts';
export { isLanguage, LANGUAGES, type Language } from './language.ts';
export { entryIcon, entryId, indexKeys } from './icons.ts';
export * from './planner.ts';
/** Game version and dump commit the data was compiled from (and, in a release, its version). */
export declare const GAME_DATA: MetaFile;
export interface Achievement {
    id: number;
    /** Category (goal) id; 0 is "Wonders of the World". */
    goal: number;
    /** Position within the category. */
    order: number;
    hidden: boolean;
    /** The previous tier of a multi-tier achievement, or 0. */
    prevStage: number;
    primogems: number;
    /** Target count (e.g. 40 for "open 40 chests"). */
    progress: number;
    /** Version it was added in ("4.2"); "" for disused ones nobody could earn. */
    version: string;
    /** Removed from the game: kept so stored ids resolve, but never counted. */
    disused: boolean;
}
export interface AchievementGoal {
    id: number;
    order: number;
    /** Icon name (`UI_AchievementIcon_A001`). */
    icon: string;
}
export interface AchievementData {
    /** Every achievement, disused ones included, by id. */
    achievements: Achievement[];
    byId: ReadonlyMap<number, Achievement>;
    /** Categories in game order. */
    goals: AchievementGoal[];
    goalById: ReadonlyMap<number, AchievementGoal>;
}
export declare const loadAchievements: () => Promise<AchievementData>;
export interface AchievementText {
    title: string;
    description: string;
}
export interface AchievementTexts {
    achievements: ReadonlyMap<number, AchievementText>;
    goals: ReadonlyMap<number, string>;
}
/** Achievement titles/descriptions and category names (text/<lang>.json, its own chunk). */
export declare function achievementText(lang?: Language): Promise<AchievementTexts>;
/**
 * An anecdote (the game's "Travel Accounts" side stories): the id is the one
 * the server sends (`AnecdoteInfo.id`).
 */
export interface Anecdote {
    id: number;
    /** Area (the book's tab) id. */
    area: number;
    /** Main NPC id (`AnecdoteNpc.id`). */
    npc: number;
    /** Anecdotes of one storyline share it. */
    series: number;
    /** A surprise encounter: never listed ahead or wishable (show it once met, or as "???"). */
    hidden: boolean;
    /**
     * The anecdote this one is another version of (same title), or 0. A
     * checklist counts a variant as its base: either one done means done.
     */
    variantOf: number;
    /** The anecdote that must be done first, or 0. */
    prerequisite: number;
    /** Done again and again until its follow-up unlocks (a loop). */
    repeatable: boolean;
    /** Version it first appeared in ("5.4": the table is in the dumps since 5.4). */
    version: string;
}
export interface AnecdoteArea {
    id: number;
    /** Place among the tabs, 1 first. */
    order: number;
}
export interface AnecdoteNpc {
    id: number;
    /** The game's sort order of NPCs (lower first). */
    order: number;
}
export interface AnecdoteData {
    /** Every anecdote with text, variants included, by id. */
    anecdotes: Anecdote[];
    byId: ReadonlyMap<number, Anecdote>;
    /** What a checklist counts: every anecdote but the variants, by id. */
    counted: Anecdote[];
    /** A variant's base id; any other id as is (unknown ids too). */
    baseOf(id: number): number;
    /** Tabs in order. */
    areas: AnecdoteArea[];
    /** NPCs in the game's order. */
    npcs: AnecdoteNpc[];
    npcById: ReadonlyMap<number, AnecdoteNpc>;
    constants: {
        /** Recorded anecdotes per reward. */
        rewardEvery: number;
        /** Primogems per reward. */
        rewardPrimogems: number;
        /** Hours between two wishes. */
        wishCooldownHours: number;
    };
}
/** Decodes anecdotes.json (what loadAnecdotes does after loading it). */
export declare function decodeAnecdotes(file: AnecdotesFile): AnecdoteData;
export declare const loadAnecdotes: () => Promise<AnecdoteData>;
export interface AnecdoteTextEntry {
    /** "Noelle: Bladework": the main NPC's name first, as the game writes it. */
    title: string;
    /** What happened (the book shows it once done). */
    summary: string;
    /** The teaser shown before; '' for nearly every hidden anecdote (107601 has one). */
    hint: string;
}
/** Text as the game writes it: markup (`<color=#…>`) and line breaks included. */
export interface AnecdoteTexts {
    anecdotes: ReadonlyMap<number, AnecdoteTextEntry>;
    areas: ReadonlyMap<number, string>;
    npcs: ReadonlyMap<number, string>;
}
/** Builds the maps from a text file (what anecdoteText does). */
export declare function decodeAnecdoteText(file: AnecdoteTextFile): AnecdoteTexts;
/** Anecdote titles, summaries and hints, area and NPC names (text/anecdotes-<lang>.json, its own chunk). */
export declare function anecdoteText(lang?: Language): Promise<AnecdoteTexts>;
export interface MaterialIndex {
    /** Every GOOD material key the index knows. */
    readonly size: number;
    has(key: string): boolean;
    /** Item id: the game numbers items in blocks by kind, so it sorts and groups the bag. */
    id(key: string): number | undefined;
    /** Game icon name (`UI_ItemIcon_104013`). */
    icon(key: string): string | undefined;
    /**
     * Rarity, 1-5 (`HerosWit` 4, `Apple` 1, `IntertwinedFate` 5), for every kind
     * of item; undefined for keys the index doesn't know (or, kept from an old
     * dump, whose rarity it doesn't).
     */
    rarity(key: string): number | undefined;
}
/** Decodes materials.json (what loadMaterialIndex does after loading it). */
export declare function decodeMaterialIndex(file: MaterialIndexFile): MaterialIndex;
export declare const loadMaterialIndex: () => Promise<MaterialIndex>;
export interface MaterialNames {
    /** How many keys have a name. */
    readonly size: number;
    /**
     * The key's name as the game writes it ("Hero's Wit" for `HerosWit`);
     * undefined for keys the index doesn't know (show the key then).
     */
    name(key: string): string | undefined;
}
/** Builds the lookup from materials.json and a names file (what loadMaterialNames does). */
export declare function decodeMaterialNames(index: MaterialIndexFile, text: MaterialTextFile): MaterialNames;
/**
 * The name of every material index key (data/text/materials-<lang>.json, its
 * own chunk, plus materials.json for the key order). Separate from
 * loadMaterialIndex so pages that only need ids and icons don't load names.
 */
export declare function loadMaterialNames(lang?: Language): Promise<MaterialNames>;
export interface ArtifactNames {
    /** How many sets have names. */
    readonly size: number;
    /**
     * The piece's name as the game writes it ("Witch's Flower of Blaze" for
     * `CrimsonWitchOfFlames`' flower), the same for every rarity; undefined for
     * a set the data doesn't know and a slot the set has no piece in (the
     * Prayers sets are circlets only). Sets and slots line up with
     * `artifactImage(setKey, slot)` (`@gdt/game-data/images`).
     */
    name(setKey: string, slot: ArtifactSlot): string | undefined;
}
/** Builds the lookup from a names file (what loadArtifactNames does). */
export declare function decodeArtifactNames(file: ArtifactTextFile): ArtifactNames;
/**
 * The name of every artifact piece by GOOD set key and slot
 * (data/text/artifacts-<lang>.json, its own chunk).
 */
export declare function loadArtifactNames(lang?: Language): Promise<ArtifactNames>;
/** A section of text/names-<lang>.json (`characters`, `weapons`, `sets`…; see NamesFile). */
export type NameSection = keyof NamesFile;
/**
 * Game names in one language as compiled (data/text/names-<lang>.json, its
 * own chunk): characters, weapons, artifact sets, stats, elements, weapon
 * types, Inventory tabs, regions, normal bosses, enemy groups, monsters,
 * local specialty areas and hints, artifact and material domains, weekly
 * bosses (NamesFile says what each section is keyed by). A translated file
 * lacks the few names the game has no text for: `loadGameNames` falls back to
 * English for those.
 */
export declare function loadNames(lang?: Language): Promise<NamesFile>;
export interface GameNames {
    readonly lang: Language;
    /**
     * The name in `lang`, else in English (a translated file can lack one);
     * undefined for a key no file names. Ids may be numbers (`regions`,
     * `bosses`, `enemies`, `artifactDomains`); `monsters`, `areas` and `hints`
     * are keyed by their English text (as `@gdt/game-data/farming` gives it).
     */
    name(section: NameSection, key: string | number): string | undefined;
    /** Whether `lang` itself names it (false where `name` reads English, or nothing). */
    has(section: NameSection, key: string | number): boolean;
}
/**
 * Builds the lookup from a language's names file and, for a language other
 * than English, the English one to fall back on (what loadGameNames does).
 */
export declare function decodeNames(file: NamesFile, lang?: Language, english?: NamesFile): GameNames;
/**
 * Game names in `lang` with English where it has none: loads
 * text/names-<lang>.json and, for any other language, text/names-en.json too.
 */
export declare function loadGameNames(lang?: Language): Promise<GameNames>;
/**
 * What the last image check found (data/missing-images.json): the
 * names static.nanoka.cc did not serve, and which of them gi-cdn.ley-courier.workers.dev
 * serves. Resolve URLs with `imageUrlOf` (`@gdt/game-data/image-url`).
 */
export declare const loadImageCoverage: () => Promise<ImageCoverage>;
/** The names static.nanoka.cc did not serve at the last check (see loadImageCoverage). */
export declare const loadMissingImages: () => Promise<ReadonlySet<string>>;
