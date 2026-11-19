/**
 * The in-game character panel, computed from GOOD data (data/stats.json): what the Attributes screen shows for a
 * character with a weapon and artifacts, without team buffs, resonance or
 * conditional effects (like Enka's cards). Imported statically.
 *
 * ```ts
 * import { computeStats } from '@gdt/game-data/stats'
 * computeStats(
 *   { key: 'HuTao', level: 90, ascension: 6 },
 *   { key: 'StaffOfHoma', level: 90, ascension: 6, refinement: 1 },
 *   artifacts, // GOOD artifacts equipped by the character
 * ) // { hp: 18663, atk: 715, critDmg: 154.6, elementalDmg: { pyro: 0, … }, … }
 * ```
 *
 * The formula (https://genshin-impact.fandom.com/wiki/Character/Level_Scaling?oldid=2061969):
 * base HP/ATK/DEF = value at level 1 x the curve's multiplier at the level +
 * what the ascension phase adds (the weapon's base ATK, grown the same way,
 * adds to the character's); HP = base x (1 + HP%) + flat HP, and so for ATK
 * and DEF; everything else adds up. The panel rounds for display: whole
 * numbers for HP, ATK, DEF and Elemental Mastery, one decimal for
 * percentages.
 *
 * GOOD substats are displayed values (CRIT Rate 3.9 for 0.0389…):
 * `exactSubstat` finds the rolls that display as that value, so totals add
 * up like the game's instead of adding rounding errors.
 */
import type { StatValues } from './format.ts';
export type { StatKey, StatValues } from './format.ts';
/** What the panel reads of a GOOD character. */
export interface StatCharacter {
    key: string;
    level: number;
    ascension: number;
}
/** What the panel reads of a GOOD weapon. */
export interface StatWeapon {
    key: string;
    level: number;
    ascension: number;
    /** 1-5 */
    refinement: number;
}
/** What the panel reads of a GOOD artifact. */
export interface StatArtifact {
    setKey: string;
    rarity: number;
    level: number;
    mainStatKey: string;
    substats: readonly {
        key: string;
        value: number;
    }[];
}
/** Elements as GOOD writes them in stat keys (`pyro_dmg_`). */
export type ElementKey = 'anemo' | 'geo' | 'electro' | 'dendro' | 'hydro' | 'pyro' | 'cryo';
export declare const ELEMENT_KEYS: readonly ElementKey[];
/** The Attributes screen, as displayed: whole numbers and percentages with one decimal. */
export interface PanelStats {
    hp: number;
    atk: number;
    def: number;
    /** Elemental Mastery. */
    em: number;
    /** Percent (62.2 for 62.2%), as are all the rest. */
    critRate: number;
    critDmg: number;
    /** Energy Recharge. */
    er: number;
    elementalDmg: Record<ElementKey, number>;
    physicalDmg: number;
    /** Healing Bonus. */
    healing: number;
    /** The white numbers left of the green ones. */
    base: {
        hp: number;
        atk: number;
        def: number;
    };
    /**
     * What the panel doesn't list, in percent: `dmg_` (all DMG: Freedom-Sworn,
     * Skyward Pride; not included in the elemental and physical bonuses),
     * `shield_`, `incHeal_`, `<element>_res_`.
     */
    other: Record<string, number>;
}
/** Whether a stat key is a percentage (GOOD's trailing underscore). */
export declare const isPercentStat: (key: string) => boolean;
/** A stat as the panel displays it: game value -> whole number, or percent with one decimal. */
export declare function displayStat(key: string, value: number): number;
/** Whether the data knows a character's stats. */
export declare const hasCharacterStats: (key: string) => boolean;
/** Whether the data knows a weapon's stats. */
export declare const hasWeaponStats: (key: string) => boolean;
/**
 * A character's own stats at a level and ascension: `baseHp`, `baseAtk`,
 * `baseDef`, the base CRIT and Energy Recharge, and the ascension stat.
 */
export declare function characterStats({ key, level, ascension }: StatCharacter): StatValues;
/**
 * A weapon's own stats at a level and ascension, as its in-game page lists
 * them: `baseAtk` and its substat (none on 1-2★), without the passive's.
 */
export declare function weaponBaseStats({ key, level, ascension, }: Omit<StatWeapon, 'refinement'>): StatValues;
/** A weapon's stats at a level, ascension and refinement: `baseAtk`, its substat, its passive's stats. */
export declare function weaponStats({ key, level, ascension, refinement }: StatWeapon): StatValues;
/** An artifact main stat's game value at a rarity and level (undefined when it can't roll there). */
export declare function artifactMainStat(rarity: number, level: number, key: string): number | undefined;
/** What one roll of a substat adds at a rarity, lowest first (game values). */
export declare function substatRolls(rarity: number, key: string): readonly number[];
/**
 * The game value of a GOOD substat (a displayed value: 3.9 for CRIT Rate
 * 3.89%, 538 for HP 537.75): the fewest rolls whose sum displays as that
 * value (the one closest to it when several do). Values that no roll sum
 * displays as (another exporter's exact value) are taken as they are.
 */
export declare function exactSubstat(rarity: number, key: string, value: number): number;
/** The stats of one artifact: its main stat and substats (game values). */
export declare function artifactStats(artifact: StatArtifact): StatValues;
/** The stats the equipped artifacts' set bonuses add (2-piece ATK% and the like). */
export declare function setBonusStats(artifacts: readonly Pick<StatArtifact, 'setKey'>[]): StatValues;
/** Every stat summed (game values; `baseHp`… hold the bases), before the panel's HP/ATK/DEF formula. */
export declare function statTotals(character: StatCharacter, weapon: StatWeapon | null, artifacts?: readonly StatArtifact[]): StatValues;
/** The panel's HP, ATK and DEF and every other stat from summed stats (game values, unrounded). */
export declare function panelValues(stats: StatValues): StatValues;
/**
 * The Attributes screen for a character with a weapon (null: none) and its
 * artifacts (GOOD's; any number), as the game displays it.
 */
export declare function computeStats(character: StatCharacter, weapon: StatWeapon | null, artifacts?: readonly StatArtifact[]): PanelStats;
