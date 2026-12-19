/**
 * Runs, resin and days to farm what the totals still miss, pure and
 * synchronous, from the hand-kept, wiki-sourced averages in
 * `data/drops.json` (`loadDropRates`)
 * and the game data's domain tiers, boss levels and resin costs:
 *
 * - talent and weapon domains (20 resin), by entrance: the highest tier the
 *   Adventure Rank opens; tiered families count crafting, so
 *   runs = max over t of ceil(Σ_{k≤t} missing_k·3^(k-1) / Σ_{k≤t} perRun_k·3^(k-1)).
 *   Lower tiers only come from lower drops; higher tiers can be crafted up.
 * - normal bosses (40 resin) and their gems, by World Level;
 * - weekly bosses (30 for the first claims each week, then 60), pooled per
 *   boss since Dream Solvent converts within the trio, with the solvent the
 *   random drops are expected to need; one claim per boss per week;
 * - ley lines (20 resin): character EXP and Mora by World Level, the Mora
 *   left after what the planned domain runs pay out.
 *
 * Nothing is guessed: a source without a rate for the account's bracket is
 * `no-rate`; one the account can't farm yet (AR/WL below the first tier) is
 * `locked`. Where the wiki gives only a guaranteed minimum (World Level 9
 * boss materials) the estimate uses it and says the runs are an upper bound
 * (`RunEstimate.upperBound`). With AR or WL unknown (null) the top
 * bracket is assumed and the result says so. `domainSchedule` and
 * `todayPlan` sort the domains by day; `resinNow` estimates the resin held
 * now from a snapshot.
 */
import type { DropRates } from './drops.ts';
import type { DomainEntry, DomainTier, PlannerData, WeeklyBoss } from './planner.ts';
import { type WeeklyBossTotal } from './planner-convert.ts';
import { type MaterialLine, type PlanGoal, type PlanOptions, type PlanTotals, type SourceGroup } from './planner-math.ts';
export interface EstimateOptions {
    /** Adventure Rank; null/undefined: unknown, the top bracket is assumed. */
    ar?: number | null;
    /** World Level; null/undefined: unknown, the top bracket is assumed. */
    wl?: number | null;
}
/**
 * - `ok`: estimated
 * - `done`: nothing missing
 * - `no-rate`: drops.json has no average for this bracket (no estimate, by design)
 * - `locked`: the account's AR/WL can't farm it yet
 * - `not-farmed`: no resin source (local specialties, enemy drops, crowns,
 *   quest-only weekly materials, Brilliant Diamond)
 */
export type EstimateStatus = 'ok' | 'done' | 'no-rate' | 'locked' | 'not-farmed';
export interface Bracket {
    /** Domain tier (1 = I), weekly boss level, or World Level. */
    kind: 'tier' | 'level' | 'wl';
    value: number;
    /** Adventure Rank the bracket needs (domain tiers, weekly boss levels). */
    ar: number | null;
    /** AR/WL was unknown: the top bracket was assumed. */
    assumed: boolean;
}
export interface RunEstimate {
    runs: number;
    /** Original Resin for them (weekly: the discounted price, see `WeeklyRun`). */
    resin: number;
    /** Days of regenerated resin (180 a day), rounded up. */
    days: number;
    /** The same resin in Condensed Resin, rounded up. */
    condensed: number;
    resinPerRun: number;
    /** Average per run used: lowest-tier units for tiered families, EXP or Mora for ley lines. */
    perRun: number;
    bracket: Bracket;
    /**
     * The rate is a guaranteed minimum, not an average (World Level 9 boss
     * materials): `runs` is the most it takes ("at most N runs"). Absent: an average.
     */
    upperBound?: boolean;
}
export interface FarmGroup extends SourceGroup {
    status: EstimateStatus;
    run: RunEstimate | null;
    /** The domain entrance (talent books, weapon materials). */
    entry: DomainEntry | null;
    /** Missing per tier, lowest first (one entry for single materials). */
    missingByTier: number[];
}
export interface FarmDomain {
    /** `domain:<entry id>` */
    id: string;
    entry: DomainEntry;
    /** Families of the entrance something needs, in day order. */
    groups: FarmGroup[];
    /** `ok` when every family with something missing has an estimate. */
    status: EstimateStatus;
    /** Runs of all its families together. */
    run: RunEstimate | null;
    goals: string[];
}
export interface WeeklyRun extends RunEstimate {
    /** One claim per boss per week: weeks = runs. */
    weeks: number;
    /** All runs at full price / all at the weekly discount. */
    resinMax: number;
    resinMin: number;
    /** Dream Solvent the expected drops need converted, and what the runs drop. */
    solvent: {
        need: number;
        income: number;
    };
}
export interface FarmWeekly {
    /** `weekly:<boss key>`, or `weekly:unfarmable`. */
    id: string;
    /** null for weekly materials no boss drops (quest rewards). */
    boss: WeeklyBoss | null;
    lines: MaterialLine[];
    /** The Dream Solvent detail for this boss (null with `solvent: false`). */
    conversion: WeeklyBossTotal | null;
    goals: string[];
    need: number;
    missing: number;
    status: EstimateStatus;
    run: WeeklyRun | null;
}
export interface WeeklyTotal {
    runs: number;
    /** Longest boss: one claim per boss per week. */
    weeks: number;
    /** With the weekly discount on the first claims of each week. */
    resin: number;
    resinMax: number;
    solvent: {
        need: number;
        income: number;
        held: number;
        short: number;
    };
    /** A boss with something missing has no estimate. */
    partial: boolean;
}
export interface FarmLeyLine {
    kind: 'exp' | 'mora';
    /** Character EXP points / Mora still missing. */
    missing: number;
    /** Mora the planned domain runs pay (taken off `missing` before counting runs). */
    fromDomains: number;
    status: EstimateStatus;
    run: RunEstimate | null;
}
export interface FarmTotal {
    /**
     * Domains, normal boss materials and ley lines (like Seelie's headline:
     * weekly bosses and gems are separate).
     */
    runs: number;
    resin: number;
    days: number;
    condensed: number;
    /** Something farmable is missing without an estimate. */
    partial: boolean;
    /** Sources the account's AR/WL can't farm yet. */
    locked: number;
    /** Normal boss runs for gems (not in `resin`). */
    gems: {
        runs: number;
        resin: number;
    };
    /** Some of the runs are upper bounds (`RunEstimate.upperBound`): the total is at most this. */
    upperBound?: boolean;
}
export interface FarmPlan {
    /** Per family or material (no weekly: see `weekly`), like `sourceGroups`, with estimates. */
    groups: FarmGroup[];
    /** Domain entrances with something needed (talent first). */
    domains: FarmDomain[];
    /** Weekly bosses with something needed, then quest-only weekly materials. */
    weekly: FarmWeekly[];
    weeklyTotal: WeeklyTotal;
    leyLines: {
        exp: FarmLeyLine;
        mora: FarmLeyLine;
    };
    total: FarmTotal;
    /** AR / WL unknown: top brackets assumed. */
    assumed: {
        ar: boolean;
        wl: boolean;
    };
}
/**
 * Runs to farm a tiered family: missing per tier and average drops per run
 * per tier (lowest first). Crafting climbs (3 -> 1), so each prefix of tiers
 * must be covered by the drops of that prefix:
 * max over t of Σ_{k≤t} m_k·3^(k-1) / Σ_{k≤t} d_k·3^(k-1), rounded up.
 * Infinity when a tier is missing and nothing at or below it drops.
 * Without crafting (`craftable` false) each tier stands alone.
 */
export declare function tieredRuns(missing: readonly number[], perRun: readonly number[], craftable?: boolean): number;
/** The highest domain tier the Adventure Rank opens; null when it opens none. */
export declare function domainTierFor(entry: DomainEntry, ar: number | null | undefined): DomainTier | null;
/** The highest weekly boss level the Adventure Rank opens that drops its materials; null when none. */
export declare function weeklyTierFor(boss: WeeklyBoss, ar: number | null | undefined): {
    ar: number;
    level: number;
} | null;
/**
 * Estimates for everything `totals` still misses. `drops` null (not loaded)
 * gives statuses without runs.
 */
export declare function farmPlan(planner: PlannerData, totals: PlanTotals, drops: DropRates | null, options?: EstimateOptions): FarmPlan;
/**
 * Totals and estimates for one goal on its own (the goal editor's
 * "resin · days" next to its cost). The goal counts as active.
 */
export declare function goalEstimate(planner: PlannerData, goal: PlanGoal, inventory: Readonly<Record<string, number>>, drops: DropRates | null, options?: PlanOptions & EstimateOptions): FarmPlan;
export interface ScheduledDomain {
    domain: FarmDomain;
    /** The entrance's families open these days that something needs. */
    groups: FarmGroup[];
    run: RunEstimate | null;
}
export interface DaySchedule {
    /** The pair (0 = Sunday, as Date#getDay): [1, 4], [2, 5] or [3, 6]. */
    days: number[];
    domains: ScheduledDomain[];
    /** Runs of the pair's families together. */
    run: RunEstimate | null;
}
/**
 * The domains by day pair (Mon/Thu, Tue/Fri, Wed/Sat), each with only the
 * families open those days and their runs. Everything is open on Sunday.
 */
export declare function domainSchedule(plan: FarmPlan): DaySchedule[];
export interface TodayPlan {
    /** Game day on the server (0 = Sunday). */
    weekday: number;
    /** Sunday: every domain is open. */
    allOpen: boolean;
    /** Entrances open today with something needed, and only today's families. */
    domains: ScheduledDomain[];
    /** Runs of today's families together. */
    run: RunEstimate | null;
    /** Until the 04:00 server reset. */
    msUntilReset: number;
}
/** What today's open domains can farm toward the plan. */
export declare function todayPlan(plan: FarmPlan, now: number, server: string | null | undefined): TodayPlan;
/** Original Resin's natural cap and regeneration (game rules, not in the data). */
export declare const RESIN_MAX = 200;
export declare const RESIN_MINUTES = 8;
export interface ResinNow {
    /** The count is known: irminsul's `gi_player.resin`, or an `OriginalResin` material count. */
    known: boolean;
    /** Where the count came from. */
    source: 'player' | 'inventory';
    /** The count, as of `at`. */
    atSnapshot: number;
    /** When the count was read (ms since epoch): the login for irminsul's, else the snapshot. */
    at: number;
    /** Estimated now: regenerated one per 8 minutes up to 200 (more only from refills). */
    original: number;
    /** When it reaches 200 (ms since epoch); null when it already has. */
    fullAt: number | null;
    /** Resin held in items (Fragile, Transient, Condensed: 60 each). */
    bag: number;
    items: {
        key: string;
        count: number;
        resin: number;
    }[];
    /** original + bag */
    total: number;
}
/** irminsul's Original Resin and when the game sent it (see `accountPlayer`). */
export interface LoginResin {
    value: number;
    at: number;
}
/**
 * The resin an account has now, from its newest snapshot taken at `takenAt`
 * (ms). irminsul's `gi_player.resin`, when given, is preferred over the
 * material count, and regenerates from the time it was read.
 */
export declare function resinNow(planner: PlannerData, inventory: Readonly<Record<string, number>>, takenAt: number, now: number, login?: LoginResin | null): ResinNow;
/** Days of regenerated resin `resin` takes when `available` is already held. */
export declare function daysFor(resin: number, available?: number): number;
