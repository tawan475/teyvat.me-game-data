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
import type { EnemyCategory, FarmingFile } from './format.ts';
export type { EnemyCategory } from './format.ts';
export interface Region {
    /** The game's city id (1 Mondstadt, 2 Liyue … 8 Snezhnaya): a stable order. */
    id: number;
    name: string;
}
export interface NormalBoss {
    /** Adventurer Handbook id; 0 for a boss named in the hand-kept list. */
    id: number;
    /** As the Adventurer Handbook names it ("Electro Hypostasis", "Oceanid"). */
    name: string;
    /**
     * Adventure Rank from which the Adventurer Handbook marks it on the map
     * (20; 28-30 where the region or area opens later). Fighting it needs no
     * AR; 0 when a quest unlocks it instead (Cryo Hypostasis).
     */
    handbookAr: number;
    /** Its boss materials (GOOD keys). */
    drops: readonly string[];
    /** The Ascension Gem families it drops (each: GOOD keys, lowest tier first). */
    gems: readonly (readonly string[])[];
    /** Names of its monsters (usually just the boss). */
    monsters: readonly string[];
}
export interface EnemyGroup {
    /** Adventurer Handbook id; 0 for enemies named in the hand-kept list. */
    id: number;
    /** As the Adventurer Handbook names the group ("Slime", "Hilichurl Shooter"). */
    name: string;
    category: EnemyCategory;
    /** Common drop families it drops (each: GOOD keys, lowest tier first). */
    common: readonly (readonly string[])[];
    /** Elite drop families it drops. */
    elite: readonly (readonly string[])[];
    /** Names of its monsters ("Pyro Slime", "Large Pyro Slime"…). */
    monsters: readonly string[];
}
export interface LocalSpecialty {
    key: string;
    /** null when neither the game data nor the hand-kept list says. */
    region: Region | null;
    /** Game areas its source text names ("Wolvendom"); may be empty. */
    areas: readonly string[];
    /** Its in-game source text ("Recommendation: Found in Wolvendom", "Grown in the Serenitea Pot"). */
    hints: readonly string[];
}
export interface ArtifactDomain {
    /** DungeonEntry id. */
    id: number;
    /** Entrance name, as the map shows it ("Midsummer Courtyard"). */
    name: string;
    /** Its region (null when unknown). */
    region: Region | null;
    /** Adventure Rank of its first tier. */
    ar: number;
    /** Original Resin a run costs. */
    resin: number;
    /**
     * Artifact sets (GOOD keys) it drops at the highest rarity any domain drops
     * them at, 5★ first: its two 5★ sets, then the 4★ and 3★ sets it shares
     * with other domains.
     */
    sets: readonly string[];
    /** The rarity of each of `sets` (5 for the domain's own two). */
    rarities: readonly number[];
}
export interface FarmingData {
    /** Regions with local specialties or artifact domains, in the game's order. */
    regions: Region[];
    /** Normal bosses, in Adventurer Handbook order (hand-kept ones last). */
    bosses: NormalBoss[];
    /** Enemy groups, in Adventurer Handbook order (hand-kept ones last). */
    enemies: EnemyGroup[];
    local: LocalSpecialty[];
    /** Boss material key -> the bosses that drop it. */
    bossesOf: ReadonlyMap<string, readonly NormalBoss[]>;
    /** Gem key (any tier) -> the normal bosses that drop it, those with fewer gem families first. */
    gemBossesOf: ReadonlyMap<string, readonly NormalBoss[]>;
    /**
     * Common or elite drop key (any tier) -> the enemy groups that drop it:
     * groups of the drop's own category first (common enemies for a common
     * drop), then those dropping fewer families, then handbook order. For
     * Damaged Mask: Hilichurl, Hilichurl Shooter, Samachurl, Mitachurl,
     * Hilichurl Chieftain.
     */
    enemiesOf: ReadonlyMap<string, readonly EnemyGroup[]>;
    /** Local specialty key -> its region and areas. */
    localOf: ReadonlyMap<string, LocalSpecialty>;
    /** Artifact domain entrances, by DungeonEntry id (empty for files built before them). */
    artifactDomains: ArtifactDomain[];
    /** Artifact set key -> the domains dropping it (a 5★ set: its one domain), in entry order. */
    artifactDomainsOf: ReadonlyMap<string, readonly ArtifactDomain[]>;
}
/** Where a material is farmed (see `farmingSource`). */
export type FarmingSourceKind = 'boss' | 'gem' | 'enemy' | 'local';
export interface FarmingSource {
    kind: FarmingSourceKind;
    /**
     * Who or where, for a card: boss names (`boss`, `gem`), enemy group names
     * (`enemy`), the areas a local specialty grows in (`local`, may be empty).
     */
    names: string[];
    /** A local specialty's region; null otherwise (or when unknown). */
    region: Region | null;
    /** `boss` / `gem`: the lowest handbook AR among the bosses (see NormalBoss.handbookAr); else 0. */
    handbookAr: number;
    bosses: readonly NormalBoss[];
    enemies: readonly EnemyGroup[];
    /** `local`: the item's in-game source text. */
    hints: readonly string[];
}
/** Decodes `data/farming.json` (exported for tests; apps use loadFarming). */
export declare function decodeFarming(file: FarmingFile): FarmingData;
/** The farming sources (cached; a failed load is retried next call). */
export declare function loadFarming(): Promise<FarmingData>;
/**
 * Where to farm a material, by GOOD key (any tier): the normal bosses of a
 * boss material, the bosses dropping a gem, the enemies dropping a common or
 * elite drop, or a local specialty's region and areas. null for anything
 * else (domains, weekly bosses and ley lines are in planner.json) and for
 * items without a known source.
 */
export declare function farmingSource(farming: FarmingData, key: string): FarmingSource | null;
/** Local specialties grouped by region, in the game's region order (unknown region last). */
export declare function localByRegion(farming: FarmingData): {
    region: Region | null;
    local: LocalSpecialty[];
}[];
/** The artifact domains dropping a set (GOOD key), in entry order; empty when no domain does. */
export declare function artifactDomainsFor(farming: FarmingData, setKey: string): readonly ArtifactDomain[];
