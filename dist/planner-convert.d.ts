/**
 * What the inventory can turn into, pure and synchronous. `planTotals`
 * (planner-math) runs these after summing the goals; each is exported for
 * tests and for pages that show one step on its own.
 *
 * - `craftFamily`: 3 of a tier -> 1 of the next, within a family, for Mora.
 * - `convertWeekly`: Dream Solvent turns one weekly boss material into
 *   another of the same boss (Seelie's rule: a boss is covered when its three
 *   materials held cover their three needs), limited by the solvent held.
 * - `convertGems`: Dust of Azoth turns a spare gem into the same tier of
 *   another element (1/3/9/27 dust per tier; Brilliant Diamond never).
 * - `forgeOre`: Mystic Enhancement Ore from the chunks held.
 * - `craftingSteps`: the checklist of crafts, conversions and forging that
 *   the totals assume, to do in game before levelling.
 */
import type { PlannerData, PlannerMaterial, WeeklyBoss } from './planner.ts';
import type { ExpTotal, MaterialLine, PlanTotals } from './planner-math.ts';
type Inventory = Readonly<Record<string, number>>;
/** What a tier has left once its own need and the crafting above are paid. */
export declare function spareOf(line: MaterialLine): number;
/**
 * Fills `crafted`, `spent` and `missing` on one family's tiers (lowest
 * first) and returns the crafting mora. Pass 1 finds how many of each tier
 * the spares below could make; pass 2 walks down from the top, crafting only
 * what a tier is short of, so a craft is only counted (and paid) when used.
 * `craftMora` empty means the family cannot be crafted.
 */
export declare function craftFamily(tiers: MaterialLine[], craftMora: readonly number[]): number;
export interface Conversion {
    from: PlannerMaterial;
    to: PlannerMaterial;
    count: number;
    /** Dream Solvent or Dust of Azoth spent. */
    cost: number;
}
export interface WeeklyBossTotal {
    boss: WeeklyBoss;
    /** The trio, need 0 for what no goal needs. */
    lines: MaterialLine[];
    need: number;
    have: number;
    /** Still missing after the conversions made. */
    missing: number;
    /** Conversions the materials held allow: min(total shortage, total spare). */
    possible: number;
    /** Conversions made (the solvent held allowed). */
    conversions: Conversion[];
    /** Possible conversions not made for lack of Dream Solvent. */
    blocked: number;
    /** Materials held beyond the boss's needs after conversions. */
    spare: number;
}
export interface SolventTotal {
    /** GOOD key of Dream Solvent. */
    key: string;
    /** Solvent every possible conversion takes (Seelie's "need"). */
    need: number;
    have: number;
    /** Solvent the conversions made use. */
    used: number;
    missing: number;
    /** Conversions not made for lack of solvent (their materials stay missing). */
    blocked: number;
    /** Bosses with something needed, in data order. */
    bosses: WeeklyBossTotal[];
}
/**
 * Covers weekly shortages with the same boss's spare materials, one Dream
 * Solvent (`boss.solvent`) per conversion, while the solvent held lasts
 * (bosses in data order). Adds need-0 lines for the trio members no goal
 * needs, and updates `converted`, `convertedAway` and `missing` in place.
 */
export declare function convertWeekly(planner: PlannerData, lines: Map<string, MaterialLine>, inventory: Inventory): SolventTotal;
export interface AzothTotal {
    /** GOOD key of Dust of Azoth. */
    key: string;
    /** Dust every useful conversion would take (with unlimited dust). */
    need: number;
    have: number;
    /** Dust the conversions made use. */
    used: number;
    missing: number;
    conversions: Conversion[];
    /** Crafting Mora the conversions add (counted in the totals' crafting Mora). */
    mora: number;
}
/**
 * Covers missing gems with spare gems of other elements, tier for tier, for
 * Dust of Azoth (`planner.azoth.dust` per gem), crafting the converted gems up
 * where that helps. Spares are what each family holds beyond its own needs
 * after crafting. Families are served in data order while `dust` lasts
 * (default: the dust held less what item goals ask for).
 * Updates the lines in place (adding need-0 lines for source families no
 * goal needs) and returns what was done; the crafting Mora is in `mora`.
 */
export declare function convertGems(planner: PlannerData, lines: Map<string, MaterialLine>, inventory: Inventory, dust?: number): AzothTotal;
export interface ForgeTotal {
    ore: PlannerMaterial;
    /** Ores to forge from the chunks held (at most what is missing). */
    count: number;
    /** Weapon EXP they give. */
    exp: number;
    inputs: {
        key: string;
        count: number;
    }[];
    mora: number;
    /** Forging time of them all, in seconds (the blacksmith's queue limits aside). */
    seconds: number;
    /** Ores still missing after forging. */
    short: number;
}
/**
 * Mystic Enhancement Ore (the largest weapon EXP item) the chunks held can
 * be forged into, for the weapon EXP still missing. Null when nothing is
 * missing or the data has no recipe. Doesn't change `weaponExp`; planTotals
 * applies it.
 */
export declare function forgeOre(planner: PlannerData, weaponExp: Pick<ExpTotal, 'missing'>, inventory: Inventory): ForgeTotal | null;
export type PlanStep = {
    kind: 'craft';
    from: PlannerMaterial;
    to: PlannerMaterial;
    /** Made. */
    count: number;
    /** Of `from` used (3 each). */
    uses: number;
    mora: number;
} | {
    kind: 'convert';
    from: PlannerMaterial;
    to: PlannerMaterial;
    count: number;
    /** Currency spent: Dream Solvent or Dust of Azoth (GOOD key). */
    via: string;
    cost: number;
} | {
    kind: 'forge';
    /** GOOD key of the input (Crystal Chunk…). */
    input: string;
    to: PlannerMaterial;
    count: number;
    uses: number;
    mora: number;
    seconds: number;
};
/**
 * What the totals assume you do in game before levelling, in order:
 * conversions (Dream Solvent, Dust of Azoth), then crafts from the lowest
 * tier up, then forging. Everything listed can be done now with the stock.
 */
export declare function craftingSteps(planner: PlannerData, totals: PlanTotals): PlanStep[];
export {};
