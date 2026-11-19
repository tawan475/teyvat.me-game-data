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
import type { EnemiesFile, EnemyFaction } from './format.ts';
import type { Language } from './language.ts';
export type { EnemyFaction };
/** The categories in the game's order: monsters, then wildlife. */
export declare const ENEMY_FACTIONS: readonly EnemyFaction[];
/** Wildlife categories (no stats). */
export declare const WILDLIFE: ReadonlySet<EnemyFaction>;
/** RES order in `EnemyStats.res`. */
export declare const RES_ELEMENTS: readonly ["pyro", "hydro", "dendro", "electro", "anemo", "cryo", "geo", "physical"];
export interface EnemyStats {
    monster: number;
    hp: number;
    hpCurve: string;
    atk: number;
    atkCurve: string;
    def: number;
    defCurve: string;
    em: number;
    multiplayer: number;
    /** RES_ELEMENTS order; 0.1 = 10%. */
    res: number[];
}
export interface Enemy {
    id: number;
    faction: EnemyFaction;
    describe: number;
    icon: string;
    order: number;
    /** null for wildlife. */
    stats: EnemyStats | null;
    variants: EnemyStats[];
    /** Material keys (src/index.ts loadMaterialIndex). */
    drops: string[];
    /** What the Spiral Abyss spawns of the kind when it differs from `stats` (null: the same). */
    abyss: EnemyStats | null;
    /** What the Stygian Onslaught spawns of the kind (null: none). */
    stygian: EnemyStats | null;
}
/** A Local Legend (overworld enemy with the game's Local Legend mark). */
export interface LocalLegend {
    /** Its defeat achievement's id, else its first monster's. */
    id: number;
    /** CityConfigData id; 0 for a LocalLegend row the data doesn't place yet. */
    region: number;
    /** What is fought: one monster, or a group (a pair, a trio). */
    monsters: EnemyStats[];
    /** One picture per monster. */
    icons: string[];
    /** Its defeat achievements (the first is the defeat itself); none from Luna I on. */
    achievements: number[];
}
/** How far above the world's enemies Local Legends fight. */
export declare const LOCAL_LEGEND_LEVEL_BONUS = 3;
/**
 * The level Local Legends fight at in a World Level (1..n; others clamp): that World Level's
 * monster level (`worldLevels`, WorldLevel's) + 3, so Lv. 103 at World Level 9 (Alioth's figures
 * are exactly each monster's HP there). 0 without the table.
 */
export declare function localLegendLevel(worldLevel: number, worldLevels: readonly number[]): number;
export interface StatsAt {
    /** With 1, 2, 3 and 4 players. */
    hp: number[];
    atk: number[];
    def: number;
    em: number;
}
export interface Enemies {
    /** The game's order. */
    enemies: Enemy[];
    /** The archive's entries and the endgame's own (kinds the archive lacks; id = the kind's). */
    byId: ReadonlyMap<number, Enemy>;
    /** The Local Legends in the wiki's order by region. */
    legends: LocalLegend[];
    /** The monster level at each World Level 1..n (index 0 = World Level 1); for localLegendLevel. */
    worldLevels: readonly number[];
    /** A monster's stats at a level (1-200, clamped). */
    statsAt(stats: EnemyStats, level: number): StatsAt;
}
/** Highest level the curves cover. */
export declare const MAX_ENEMY_LEVEL = 200;
/** Decodes enemies.json (what loadEnemies does after loading it). */
export declare function decodeEnemies(file: EnemiesFile): Enemies;
export declare const loadEnemies: () => Promise<Enemies>;
export interface EnemyNames {
    /** The entry's name ('' when none). */
    name(id: number): string;
    /** Its special names (MonsterSpecialName), possibly none. */
    special(id: number): string[];
    /** A Local Legend's name, subtitle and description ('' when it has none). */
    legend(id: number): {
        name: string;
        subtitle: string;
        description: string;
    };
}
/** Entry names in a language, English where it lacks one. */
export declare function loadEnemyNames(lang?: Language): Promise<EnemyNames>;
/** An entry's archive text (line breaks, colour spans: read with gameTextLines), English as the fallback. */
export declare function loadEnemyDescription(id: number, lang?: Language): Promise<string>;
