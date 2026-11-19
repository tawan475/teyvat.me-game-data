/**
 * The in-game Inventory (data/bag.json): its tabs
 * in the game's order, which tab holds each material, and the game's
 * default order within a tab.
 *
 * ```ts
 * import { loadBag } from '@gdt/game-data/bag'
 * const bag = await loadBag() // loads bag.json and the material index
 * bag.tabs.map((t) => t.name) // ['Weapons', 'Artifacts', 'Character Development Items', 'Food', …]
 * bag.tab('HerosWit') // 'development'
 * keys.sort(bag.order) // as the game lists them
 * ```
 *
 * `weaponBagOrder` sorts GOOD weapons like the Weapons tab, synchronously
 * (from the catalog).
 */
import type { ArtifactSlot, BagFile, BagTab, MaterialIndexFile } from './format.ts';
export type { BagTab } from './format.ts';
export interface BagTabInfo {
    key: BagTab;
    /** The client's page id (`ITEM_AVATAR`…). */
    page: string;
    /** The tab's title in game ("Character Development Items"). */
    name: string;
    /** How many material index keys sit in it (0 for Furnishings: furniture isn't a material). */
    size: number;
}
/** What weaponBagOrder reads of a GOOD weapon. */
export interface BagWeapon {
    key: string;
    level: number;
    refinement?: number;
}
/** What artifact order reads of a GOOD artifact. */
export interface BagArtifact {
    setKey: string;
    slotKey: ArtifactSlot;
    rarity: number;
    level: number;
}
export interface Bag {
    /** Every Inventory tab, left to right as the game shows them. */
    tabs: readonly BagTabInfo[];
    /** The tabs that hold materials (what a GOOD `materials` export fills), in the game's order. */
    materialTabs: readonly BagTabInfo[];
    /**
     * The tab a material key sits in; null when it sits in none (currencies,
     * garden seeds, card game items, keys the game no longer has), undefined
     * for keys newer than this data.
     */
    tab(key: string): BagTab | null | undefined;
    /** A key's place in the game's default order (ascending; keys in no tab after, unknown keys last). */
    sortKey(key: string): number;
    /** Compares two material keys as the game orders them: `keys.sort(bag.order)`. */
    order: (a: string, b: string) => number;
    /** The given keys that sit in a tab, in the game's order. */
    keysIn(tab: BagTab, keys: Iterable<string>): string[];
    /**
     * The Artifacts tab's default sort ("Quality", descending): rarity, then
     * level. Ties (not checked in game): newer set first (higher set id), then
     * flower to circlet.
     */
    artifactOrder: (a: BagArtifact, b: BagArtifact) => number;
}
/** Builds the lookups from the two files (what loadBag does after loading them). */
export declare function decodeBag(file: BagFile, index: MaterialIndexFile): Bag;
/** Loads bag.json and the material index (each its own chunk), once. */
export declare function loadBag(): Promise<Bag>;
/**
 * The Weapons tab's default sort ("Quality", descending): rarity, then level,
 * then refinement, then the newest weapon first (higher item id, from the
 * catalog). Rarity and level are the game's sort; the tie-breaks follow a
 * 7.1 screenshot (the newest 5-star at level 90 first). Unknown keys last.
 */
export declare function weaponBagOrder(a: BagWeapon, b: BagWeapon): number;
