/**
 * Average drops per run, hand-kept from the Genshin Impact Wiki and
 * published as `data/drops.json`. The
 * planner estimates runs, resin and days only where this file has a number;
 * a missing value means "no estimate", never a guess.
 *
 * One parser for everyone: apps load the compiled file with
 * `loadDropRates()`, the build validates the override with
 * `parseDropRates()` and fails on any problem.
 *
 * What comes from the game data instead (planner.json): domain tiers and the
 * Adventure Rank each needs, resin per domain and ley line run, domain Mora,
 * weekly boss levels per Adventure Rank.
 */
import type { DomainKind } from './format.ts';
export interface DropSource {
    id: string;
    /** Wiki page title. */
    page: string;
    /** Permalink to the revision the numbers were read from. */
    url: string;
    revid: number | null;
    /** When it was read (YYYY-MM-DD). */
    read: string;
    note: string;
}
export interface DomainTierDrops {
    /** Domain tier, 1 = I. */
    tier: number;
    /** Average per run by material tier, lowest first (Teachings, Guide, Philosophies…). */
    perRun: readonly number[];
    /** The wiki's first-roll mean of the lowest tier: what the game's preview shows (a cross-check). */
    firstRoll: number | null;
}
export interface BossDrops {
    wl: number;
    /** Boss material (Hurricane Seed…) per run; null when the wiki has none. */
    boss: number | null;
    /**
     * `boss` is the guaranteed minimum per run, not an average (World Level 9:
     * the wiki gives only "at least 3"): estimates from it are upper bounds on
     * the runs needed.
     */
    bossMinimum: boolean;
    /** Ascension gems per run by tier (Sliver first); null when the wiki has none. */
    gems: readonly number[] | null;
}
export interface LeyLineDrops {
    wl: number;
    /** Character EXP per Blossom of Revelation. */
    exp: number | null;
    /** Mora per Blossom of Wealth. */
    mora: number | null;
}
export interface DropRates {
    /** By id, as the sections cite them. */
    sources: ReadonlyMap<string, DropSource>;
    domains: Record<DomainKind, {
        sources: string[];
        tiers: ReadonlyMap<number, DomainTierDrops>;
    }>;
    bosses: {
        resin: number | null;
        sources: string[];
        byWorldLevel: ReadonlyMap<number, BossDrops>;
    };
    weekly: {
        /** Full price of a claim, and the discounted price of the first `discounts` claims each week. */
        resin: number | null;
        discountResin: number | null;
        discounts: number;
        /** Dream Solvent per claim. */
        solvent: number | null;
        sources: string[];
        /** Talent materials per claim by boss level. */
        byLevel: ReadonlyMap<number, number>;
        /** Bosses outside domains (by their trio's lowest-id material key): per World Level. */
        byWorldLevel: ReadonlyMap<string, ReadonlyMap<number, number>>;
    };
    leyLines: {
        sources: string[];
        byWorldLevel: ReadonlyMap<number, LeyLineDrops>;
    };
}
export declare function emptyDropRates(): DropRates;
/**
 * Reads drops.json (the override or its compiled copy). Malformed parts are skipped and reported in
 * `problems` (the build fails on any); what is valid is still returned.
 */
export declare function parseDropRates(json: unknown): {
    rates: DropRates;
    problems: string[];
};
/**
 * The drop rates (cached; a failed load is retried next call). Malformed
 * entries are dropped silently here: the build has already refused them.
 */
export declare function loadDropRates(): Promise<DropRates>;
