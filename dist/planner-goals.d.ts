/**
 * Per-goal helpers over planner-math, pure and synchronous:
 *
 * - `raiseForTalents` / `clampTalents`: make a character target the game
 *   allows (talent levels need an ascension phase), for the goal editor;
 * - `goalStatus`: Seelie's three states per material of a goal: enough for
 *   all goals, enough for this goal alone, or short;
 * - `nextStep`: the furthest a goal can go right now with the stock (levels
 *   and ascensions first, then talents one level at a time).
 */
import type { AscensionPhase, PlannerData } from './planner.ts';
import { type CharacterState, type PlanGoal, type PlanOptions, type PlanTotals, type Requirement, type WeaponState } from './planner-math.ts';
type Inventory = Readonly<Record<string, number>>;
/**
 * A character target with the ascension raised to what its talents need
 * (and the level with it, to that phase's starting cap). `raised` is the
 * phase it took, or null when the target was already valid. `table` is
 * `planner.talentAscension`.
 */
export declare function raiseForTalents<T extends CharacterState>(phases: readonly AscensionPhase[], target: T, table?: readonly number[]): {
    target: T;
    raised: number | null;
};
/** Talent levels lowered to what the target's ascension allows (the other way to fix a target). */
export declare function clampTalents<T extends CharacterState>(target: T, table?: readonly number[]): {
    target: T;
    clamped: boolean;
};
/** `all`: the stock covers every goal's need of it; `alone`: only this goal's; `short`: not even that. */
export type StockStatus = 'all' | 'alone' | 'short';
export interface GoalStatus {
    /** Per GOOD key of the goal's materials. */
    items: Map<string, StockStatus>;
    /** null when the goal needs none. */
    characterExp: StockStatus | null;
    weaponExp: StockStatus | null;
    mora: StockStatus | null;
    /** The worst of them all. */
    overall: StockStatus;
}
/**
 * Seelie's cost-tile colours for one goal. `all` is the plan's totals with
 * every active goal (the page has them already); without it they are
 * computed from `goals`. The goal counts as active either way.
 */
export declare function goalStatus(planner: PlannerData, goal: PlanGoal, inventory: Inventory, options?: PlanOptions & {
    all?: PlanTotals;
    goals?: readonly PlanGoal[];
}): GoalStatus;
export interface NextStep<S> {
    /** The furthest state the stock reaches now (the current one when nothing is affordable). */
    state: S;
    /** What it costs from the current state. */
    requirement: Requirement;
    /** The whole goal is affordable now. */
    full: boolean;
    /** Why it stops short: the stock, or the Adventure Rank an ascension needs. */
    stop: 'stock' | 'ar' | null;
}
/** The stock (crafting and the plan options included) covers a requirement on its own. */
export declare function affordable(planner: PlannerData, requirement: Requirement, inventory: Inventory, options?: PlanOptions): boolean;
/**
 * How far a character goal can go now: level/ascension milestones in order
 * while the stock covers them (and the account's `ar` allows the ascension),
 * then talents one level at a time, round-robin (normal attack, skill,
 * burst), within the reached ascension's cap. Null when not even the first
 * step is affordable or the goal is done.
 */
export declare function nextCharacterStep(planner: PlannerData, key: string, current: CharacterState, target: CharacterState, inventory: Inventory, options?: PlanOptions & {
    ar?: number | null;
}): NextStep<CharacterState> | null;
/** How far a weapon goal can go now: level/ascension milestones while the stock covers them. */
export declare function nextWeaponStep(planner: PlannerData, key: string, current: WeaponState, target: Pick<WeaponState, 'level' | 'ascension'>, inventory: Inventory, options?: PlanOptions & {
    ar?: number | null;
}): NextStep<WeaponState> | null;
export {};
