/**
 * Planner math over `loadPlanner()` data, pure and synchronous:
 *
 * - what one goal costs: a character from its current level, ascension and
 *   talents to a target (`characterRequirement`), a weapon from its level and
 *   ascension to a target (`weaponRequirement`). Refinement needs duplicate
 *   weapons, not materials, so it is a goal without a cost;
 * - what all goals cost together against an inventory, using spare lower
 *   tiers of a craftable family (3 -> 1, plus the crafting mora) before
 *   calling anything missing (`planTotals`);
 * - after crafting, what conversions cover (`PlanOptions`: Dream Solvent
 *   within a weekly boss, Dust of Azoth between gems, Mystic ore forged from
 *   chunks, owned characters' Mora passives; see planner-convert.ts);
 * - where the missing materials are farmed (`sourceGroups`, the older flat
 *   view; planner-estimate.ts has runs, resin and days per domain, boss and
 *   ley line from the drop rates, `data/drops.json`), with domain days on the account's
 *   server (`serverWeekday`).
 *
 * Levels follow the game's phases: ascension phase P allows levels up to
 * phase P's cap and needs the cap of phase P-1 first, and talent levels need
 * an ascension (`ascensionForTalent`): a goal's talents raise the ascension
 * it is costed at. EXP is counted in points; the books and ores it takes are
 * a separate step (`expItemMix`).
 */
import type { WeaponType } from './format.ts';
import type { AscensionPhase, ExpItem, ItemCost, PlannerData, PlannerMaterial } from './planner.ts';
import { type AzothTotal, type ForgeTotal, type SolventTotal } from './planner-convert.ts';
export { craftFamily } from './planner-convert.ts';
export interface Talents {
    auto: number;
    skill: number;
    burst: number;
}
/** A character's level, ascension and (base) talent levels, as GOOD stores them. */
export interface CharacterState {
    level: number;
    ascension: number;
    talents: Talents;
    /** EXP already held toward the next level (a capture's); counts against the cost. */
    exp?: number;
}
export interface WeaponState {
    level: number;
    ascension: number;
    refinement: number;
    /** EXP already held toward the next level (a capture's); counts against the cost. */
    exp?: number;
}
/** The tracker's stored goal shapes (`CharacterTarget`/`WeaponTarget` in @gdt/shared). */
export interface CharacterGoal extends CharacterState {
    active: boolean;
}
export interface WeaponGoal extends WeaponState {
    active: boolean;
}
export declare const TALENTS: readonly ["auto", "skill", "burst"];
export type TalentName = (typeof TALENTS)[number];
/** Talent level cap per ascension phase (the game data's `talentAscension` agrees; a test checks). */
export declare const TALENT_CAPS: readonly [1, 1, 2, 4, 6, 8, 10];
export declare function talentCap(ascension: number): number;
/**
 * The ascension phase a talent level needs: `table` is the game's
 * `planner.talentAscension` (index L-1); without it, the inverse of
 * TALENT_CAPS. Level 1 needs nothing.
 */
export declare function ascensionForTalent(level: number, table?: readonly number[]): number;
/** The ascension phase three talent levels need together. */
export declare function ascensionForTalents(talents: Talents, table?: readonly number[]): number;
export declare const NEW_CHARACTER: CharacterState;
export declare const NEW_WEAPON: WeaponState;
/** The lowest phase whose level cap reaches `level`. */
export declare function ascensionForLevel(phases: readonly AscensionPhase[], level: number): number;
/**
 * A level/ascension pair the game allows: the level within the table, the
 * ascension at least what the level needs, and the level at least the cap
 * the ascension was reached at (phase 6 is only reachable at level 80).
 */
export declare function normalizeLevel(phases: readonly AscensionPhase[], level: number, ascension: number): {
    level: number;
    ascension: number;
};
/** Level/ascension pairs a goal picker offers: 1, 20, 20+, 40, 40+, … up to the last cap. */
export declare function levelMilestones(phases: readonly AscensionPhase[]): {
    level: number;
    ascension: number;
}[];
export interface Requirement {
    /** Ascension and talent materials by GOOD key (not EXP items or Mora). */
    items: Map<string, number>;
    /** Mora for ascensions, talents and levelling (crafting is in `planTotals`). */
    mora: number;
    /** EXP points to level a character. */
    characterExp: number;
    /** EXP points to level a weapon. */
    weaponExp: number;
    /** Part of `mora` spent on ascensions (what weapon ascension passives halve). */
    ascensionMora?: number;
    /** Weapon goals: the weapon's type (for the ascension Mora passives). */
    weaponType?: WeaponType;
    /** Adventure Rank the ascensions to do need (0 when none is pending). */
    ar?: number;
    /** The ascension phase the goal is costed to: the target's, raised to what its talents need. */
    ascension?: number;
}
export declare function emptyRequirement(): Requirement;
/** Nothing left to spend: the goal is reached (or below the current state). */
export declare function isDone(requirement: Requirement): boolean;
/** EXP from level `from` to level `to` on a curve where curve[L-1] is L -> L+1. */
export declare function levelExp(curve: readonly number[], from: number, to: number): number;
export interface RequirementOptions {
    /**
     * Raise the target ascension to what its talent levels need, so the cost
     * includes those phases (default true; the game won't level a talent past
     * its ascension's cap).
     */
    talentCaps?: boolean;
}
/**
 * The cost of taking a character from `current` to `target`; null when the
 * planner data has no such character (the element-less Traveler, a character
 * newer than the data). Talents use the character's own tables (per element
 * for the Traveler: pass `TravelerGeo`, …). The target ascension is raised to
 * what its talents need (`options.talentCaps`); `ascension` on the result
 * says which phase was costed and `ar` the Adventure Rank it needs.
 */
export declare function characterRequirement(planner: PlannerData, key: string, current: CharacterState, target: CharacterState, options?: RequirementOptions): Requirement | null;
/** The cost of levelling and ascending a weapon; null for a weapon the data lacks. */
export declare function weaponRequirement(planner: PlannerData, key: string, current: Pick<WeaponState, 'level' | 'ascension' | 'exp'>, target: Pick<WeaponState, 'level' | 'ascension'>): Requirement | null;
/**
 * An extra need for one material (an item goal, Seelie's custom items), as
 * a requirement `planTotals` counts: Mora as Mora, EXP books and ores as EXP
 * points, anything else as the item (materials outside the planner data
 * included: Dream Solvent, chunks…).
 */
export declare function itemRequirement(planner: PlannerData, key: string, count: number): Requirement;
/** An item goal as `planTotals` takes it (id `item:<key>`, as the Planner page names them). */
export declare function itemGoal(planner: PlannerData, key: string, target: {
    count: number;
    active?: boolean;
}): PlanGoal;
/** The talents a character's 3rd and 5th constellations raise by 3 (null: none). */
export declare function constellationBoosts(planner: PlannerData, key: string): {
    c3: TalentName | null;
    c5: TalentName | null;
};
/**
 * Talent levels as the game shows them with constellations: +3 on the talent
 * C3 raises from constellation 3, on the one C5 raises from 5. Goals and
 * costs stay on base levels (GOOD stores base levels).
 */
export declare function boostedTalents(planner: PlannerData, key: string, talents: Talents, constellation: number): Talents;
/**
 * Weapon ascension Mora an owned character's passive saves on this
 * requirement (Raiden Shogun: swords and polearms, Wanderer: bows and
 * catalysts, half each), with who saves it; 0 and null when none applies.
 */
export declare function passiveDiscount(planner: PlannerData, requirement: Requirement, owned: ReadonlySet<string>): {
    mora: number;
    character: string | null;
};
/**
 * EXP as the fewest items with the least waste: the largest item as often as
 * it fits, then the next, and the smallest rounded up (waste stays under one
 * small item). `items` smallest first, as `planner.expItems` lists them.
 */
export declare function expItemMix(exp: number, items: readonly ExpItem[]): ItemCost[];
/** Total EXP the inventory holds as these items. */
export declare function expHeld(items: readonly ExpItem[], inventory: Readonly<Record<string, number>>): number;
/**
 * Memoises requirements per (key, current, target): the page recomputes
 * totals on every edit, but each goal's cost only changes with its own
 * numbers.
 */
export declare function createRequirementCache(planner: PlannerData, limit?: number): {
    character(key: string, current: CharacterState, target: CharacterState): Requirement | null;
    weapon(key: string, current: WeaponState, target: WeaponState): Requirement | null;
};
/** The GOOD fields the planner reads (structurally a GOOD character/weapon). */
export interface OwnedCharacter {
    key: string;
    level: number;
    ascension: number;
    talent: Talents;
}
export interface OwnedWeapon {
    key: string;
    level: number;
    ascension: number;
    refinement: number;
    location: string;
}
/**
 * A character's current state. GOOD has one Traveler entry, suffixed with the
 * element it is on (`TravelerGeo`): another element shares its level and
 * ascension but starts its talents at 1. Unowned characters start at level 1.
 */
export declare function findCharacterState(characters: readonly OwnedCharacter[], key: string): {
    state: CharacterState;
    owned: boolean;
};
/**
 * A weapon goal's current state: the copy `owner` holds, else the best spare
 * copy, else the best copy anywhere (it moved), else a new one.
 */
export declare function findWeaponState(weapons: readonly OwnedWeapon[], key: string, owner: string): {
    state: WeaponState;
    owned: boolean;
};
export interface PlanGoal {
    /** Stable id for "who needs this" (the page uses `character:Key`, `weapon:Key:Owner`). */
    id: string;
    requirement: Requirement;
    /** Inactive goals are kept but left out of the totals. */
    active?: boolean;
}
export interface MaterialLine {
    material: PlannerMaterial;
    need: number;
    have: number;
    /** Crafted into this tier from the tier below (3 -> 1). */
    crafted: number;
    /** Spent crafting the tier above. */
    spent: number;
    /** Still missing after crafting and conversions. */
    missing: number;
    /** Goals needing this material, in goal order. */
    goals: string[];
    /** Received by converting other materials (Dream Solvent, Dust of Azoth). */
    converted?: number;
    /** Given away: converted into other materials. */
    convertedAway?: number;
}
export interface ExpTotal {
    /** EXP points. */
    need: number;
    /** EXP held as books (or ores). */
    have: number;
    missing: number;
    /** The missing EXP as items to farm (`expItemMix`). */
    missingItems: ItemCost[];
    goals: string[];
}
export interface MoraTotal {
    /** Goals plus crafting and forging, less passives. */
    need: number;
    have: number;
    missing: number;
    /** Part of `need` spent crafting (conversions' crafting included). */
    crafting: number;
    /** Part of `need` spent forging ore. */
    forging: number;
    /** Saved by owned characters' passives (already taken off `need`). */
    saved: number;
    goals: string[];
}
export interface PassiveTotal {
    /** Weapon ascension Mora saved, by the character whose passive saves it. */
    saved: {
        character: string;
        mora: number;
        goals: string[];
    }[];
}
export interface PlanTotals {
    /**
     * Every material the goals need, by GOOD key, plus the other tiers of each
     * needed family (their spares may be crafted up) and the materials
     * conversions draw on, lowest tier first.
     */
    lines: Map<string, MaterialLine>;
    characterExp: ExpTotal;
    weaponExp: ExpTotal;
    mora: MoraTotal;
    /** Dream Solvent conversions; null when `options.solvent` is false. */
    solvent: SolventTotal | null;
    /** Dust of Azoth conversions; null unless `options.azoth`. */
    azoth: AzothTotal | null;
    /** Ore forged from chunks; null unless `options.forge` (or nothing missing). */
    forge: ForgeTotal | null;
    /** Mora passives applied; null unless `options.passives`. */
    passives: PassiveTotal | null;
}
export interface PlanOptions {
    /** Convert weekly boss materials with Dream Solvent (default true). */
    solvent?: boolean;
    /** Convert spare gems of other elements with Dust of Azoth (default false: dust is scarce). */
    azoth?: boolean;
    /** Count the Mystic ore the chunks held can be forged into (default false). */
    forge?: boolean;
    /** Owned character keys whose Mora passives apply (Raiden Shogun, Wanderer); null = none. */
    passives?: Iterable<string> | null;
}
/**
 * Sums the active goals and compares them with `inventory` (GOOD key -> count).
 * In a craftable family each tier first uses its own stock, then crafts from
 * the spare stock below it (spares climb tier by tier), and crafting costs
 * the family's mora per item. Lower tiers cannot be made from higher ones.
 * Then, by `options`: Dream Solvent within each weekly boss, Dust of Azoth
 * between gem elements, Mystic ore from chunks, and Mora passives.
 */
export declare function planTotals(planner: PlannerData, goals: readonly PlanGoal[], inventory: Readonly<Record<string, number>>, options?: PlanOptions): PlanTotals;
/**
 * Farming sources, Seelie-style: `talent` and `weapon` domains (by family),
 * `weekly` and normal `boss` drops, ascension `gem`s, `local` specialties,
 * `enemy` drops (common and elite families) and the `crown`.
 */
export type SourceKind = 'talent' | 'weapon' | 'weekly' | 'boss' | 'gem' | 'local' | 'enemy' | 'crown';
export declare const SOURCE_ORDER: readonly SourceKind[];
export interface Estimate {
    runs: number;
    resin: number;
}
export interface SourceGroup {
    /** `${kind}:${key}` */
    id: string;
    kind: SourceKind;
    /** Family key (lowest tier) or, for single materials, the material key. */
    key: string;
    /** "Freedom", "Tile of Decarabian's Tower", "Agnidus Agate", "Hurricane Seed". */
    name: string;
    /** Domain name for talent books and weapon materials, else ''. */
    domain: string;
    /** Days the domain drops it (0 = Sunday); empty when not a domain. */
    weekdays: readonly number[];
    /** Lowest tier first. */
    lines: MaterialLine[];
    /** Goals needing anything here, in first-need order. */
    goals: string[];
    need: number;
    missing: number;
    /** Missing in units of the lowest tier (3 per step up in a craftable family). */
    missingUnits: number;
    /** Runs and resin from the drop rates (planner-estimate.ts); null without a rate (no guessing). */
    estimate: Estimate | null;
}
/**
 * Groups the lines that something needs by where they drop. `estimate` stays
 * null here; planner-estimate.ts fills it from the drop rates.
 */
export declare function sourceGroups(totals: PlanTotals): SourceGroup[];
/** Resin regenerates one per 8 minutes. */
export declare const RESIN_PER_DAY = 180;
export type Server = 'AMERICA' | 'EUROPE' | 'ASIA' | 'SAR';
/** Server time zones (hours from UTC); the day turns at 04:00 server time. */
export declare const SERVER_UTC_OFFSET: Record<Server, number>;
export declare const RESET_HOUR = 4;
/**
 * The game day (0 = Sunday, like Date#getDay) at `now` on a server. Without
 * a server, the browser's own time zone with the same 04:00 reset.
 */
export declare function serverWeekday(now: number, server: string | null | undefined): number;
/** Milliseconds until the next 04:00 reset on a server (for re-evaluating "today"). */
export declare function msUntilReset(now: number, server: string | null | undefined): number;
export declare const WEEKDAY_LABELS: readonly ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
