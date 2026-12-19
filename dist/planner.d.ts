/**
 * The planner's tables: what every character, weapon and material costs, and
 * where it comes from (planner.json). A module of its own because the index
 * holds every language's text loaders, which a bundler cannot drop: whoever
 * needs the planner alone (the tracker's Worker) imports `@gdt/game-data/planner`.
 */
import type { DomainKind, Element, MaterialKind, PlannerFile, TalentSlot, WeaponType } from './format.ts';
export interface PlannerMaterial {
    id: number;
    /** GOOD key, as in inventories. */
    key: string;
    name: string;
    rarity: number;
    kind: MaterialKind;
    /** Game icon name. */
    icon: string;
    family: MaterialFamily | null;
    /** 1-based position in its family; 0 without one. */
    tier: number;
}
export interface MaterialFamily {
    /** GOOD key of the lowest tier. */
    key: string;
    kind: MaterialKind;
    /** Lowest tier first. */
    members: PlannerMaterial[];
    /** craftMora[i]: mora to craft one of members[i+1] from three of members[i]; empty when it cannot be crafted. */
    craftMora: number[];
    /** Domain name, for talent books and weapon materials. */
    domain: string;
    /** Days the domain drops it (0 = Sunday, as Date#getDay); empty when not from a domain. */
    weekdays: number[];
}
export interface ItemCost {
    material: PlannerMaterial;
    count: number;
}
export interface AscensionPhase {
    /** Level cap once this phase is reached. */
    cap: number;
    mora: number;
    items: ItemCost[];
    /** Adventure Rank this phase needs (0: none). */
    ar: number;
}
export interface TalentLevel {
    mora: number;
    items: ItemCost[];
}
export interface PlannerCharacter {
    key: string;
    id: number;
    rarity: number;
    /** null for characters that switch element (Manekin, Manekina). */
    element: Element | null;
    weapon: WeaponType;
    /** ascension[P]: reaching phase P (index 0 is the start: cap 20, free). */
    ascension: AscensionPhase[];
    /** talents.x[L-1]: reaching level L (index 0 is level 1, free). */
    talents: {
        normal: TalentLevel[];
        skill: TalentLevel[];
        burst: TalentLevel[];
    };
    /** The talent (GOOD name) constellations 3 and 5 raise by 3; null when none (Aloy, Manekin). */
    constellation: {
        c3: TalentSlot | null;
        c5: TalentSlot | null;
    };
}
export interface PlannerWeapon {
    key: string;
    id: number;
    rarity: number;
    type: WeaponType;
    ascension: AscensionPhase[];
    /** Cap of the last ascension phase (70 for 1-2 star weapons, else 90). */
    maxLevel: number;
}
export interface ExpItem {
    material: PlannerMaterial;
    exp: number;
}
export interface DomainTier {
    /** 1 = I. */
    tier: number;
    /** Adventure Rank to enter. */
    ar: number;
    /** Original Resin per run. */
    resin: number;
    /** Mora per run. */
    mora: number;
    /** The game's preview of the lowest-tier material per run (first roll only; 0 when none). */
    preview: number;
}
/** A talent book or weapon material domain entrance. */
export interface DomainEntry {
    /** DungeonEntry id. */
    entry: number;
    kind: DomainKind;
    /** Entrance name ("Forsaken Rift"); '' when none is known. */
    name: string;
    /** In the game's day order: Mon/Thu, Tue/Fri, Wed/Sat (each family's `weekdays` says the days). */
    families: MaterialFamily[];
    /** Lowest first; higher tiers drop more and need a higher Adventure Rank. */
    tiers: DomainTier[];
}
/** A weekly boss and its three materials (Dream Solvent converts any into another). */
export interface WeeklyBoss {
    /** GOOD key of its lowest-id material: a stable id. */
    key: string;
    name: string;
    items: PlannerMaterial[];
    /** Dream Solvent per conversion. */
    solvent: number;
    /** Boss levels that drop the materials and the Adventure Rank each needs; empty outside domains (Andrius). */
    tiers: {
        ar: number;
        level: number;
    }[];
}
export interface ForgeRecipe {
    /** GOOD key of the ore made. */
    ore: string;
    /** GOOD key of the one input. */
    input: string;
    /** Inputs per ore. */
    count: number;
    mora: number;
    seconds: number;
}
export interface AscensionMoraPassive {
    character: string;
    types: WeaponType[];
    /** Share of the weapon ascension Mora saved (0.5). */
    saved: number;
}
export interface CraftingPassive {
    character: string;
    /** Family kind it applies to when crafting. */
    kind: MaterialKind;
    /** `double`: a chance of one more product; `refund`: a chance to get `share` of the inputs back. */
    effect: 'double' | 'refund';
    chance: number;
    share: number;
}
export interface PlannerData {
    /** Highest level targets go to (levels 95/100 are not in the data yet). */
    levelCap: number;
    mora: PlannerMaterial;
    /** Mora spent per EXP point when levelling. */
    moraPerExp: {
        character: number;
        weapon: number;
    };
    /** characterExp[L-1]: EXP from level L to L+1. */
    characterExp: readonly number[];
    /** weaponExp[rarity-1][L-1]: EXP from level L to L+1. */
    weaponExp: readonly (readonly number[])[];
    /** artifactExp[rarity-1][L]: EXP from +L to +L+1. */
    artifactExp: readonly (readonly number[])[];
    /** friendshipExp[L-1]: friendship EXP from level L to L+1. */
    friendshipExp: readonly number[];
    /** EXP books and enhancement ores, smallest first. */
    expItems: {
        character: ExpItem[];
        weapon: ExpItem[];
    };
    materials: ReadonlyMap<number, PlannerMaterial>;
    materialsByKey: ReadonlyMap<string, PlannerMaterial>;
    families: MaterialFamily[];
    characters: ReadonlyMap<string, PlannerCharacter>;
    weapons: ReadonlyMap<string, PlannerWeapon>;
    /** talentAscension[L-1]: the ascension phase talent level L needs. */
    talentAscension: readonly number[];
    /** Talent book and weapon material domains, by entry id order. */
    domains: DomainEntry[];
    /** Family key -> its domain entrance. */
    domainOf: ReadonlyMap<string, DomainEntry>;
    weeklyBosses: WeeklyBoss[];
    /** Weekly material key -> its boss. */
    weeklyBossOf: ReadonlyMap<string, WeeklyBoss>;
    /** Weekly materials no boss drops and no Dream Solvent makes (quest rewards). */
    unfarmable: ReadonlySet<string>;
    /** Billet trios Dream Solvent converts (item ids; not planner materials). */
    billets: {
        items: readonly number[];
        solvent: number;
    }[];
    /** GOOD keys of the conversion currencies. */
    items: {
        dreamSolvent: string;
        dustOfAzoth: string;
    };
    /** Dust of Azoth per converted gem by tier (lowest first), and the gem families that convert. */
    azoth: {
        dust: readonly number[];
        families: ReadonlySet<string>;
    };
    /** Weapon EXP ore recipes (one input each). */
    forge: ForgeRecipe[];
    /**
     * Weapon EXP a weapon gives when used as enhancement material, by rarity
     * (index rarity-1), before its own levels.
     */
    weaponBaseExp: readonly number[];
    resin: {
        /** GOOD key of Original Resin. */
        original: string;
        /** Items that hold resin: GOOD key and resin each (Fragile, Transient, Condensed). */
        items: {
            key: string;
            resin: number;
        }[];
        /** Condensed Resin: GOOD key and most held. */
        condensed: {
            key: string;
            max: number;
        };
        /** Original Resin per Ley Line Outcrop. */
        leyLine: number;
    };
    passives: {
        ascensionMora: AscensionMoraPassive[];
        crafting: CraftingPassive[];
    };
}
export declare const loadPlanner: () => Promise<PlannerData>;
/** Exported for tests; the app uses loadPlanner. */
export declare function decodePlanner(file: PlannerFile): PlannerData;
