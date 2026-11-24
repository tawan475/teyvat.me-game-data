/**
 * Rarity, element, weapon type, region, body type, gender and role tags per GOOD key (data/catalog.json, compiled
 * from the planner tables by `pnpm build`). Imported statically (about 3 KB
 * gzipped) so an app can sort and colour a roster synchronously; a key the
 * data doesn't know (a character released after this data) gives undefined.
 */
import type { BodyType, Element, ModelGender, RoleTag, WeaponType } from './format.ts';
export { ROLE_TAGS, type BodyType, type ModelGender, type RoleTag } from './format.ts';
export interface CharacterInfo {
    rarity: number;
    /** null for characters that change element (the Traveler, Manekin and Manekina). */
    element: Element | null;
    weapon: WeaponType;
    /**
     * The region the character is from: its CityConfigData id (1 Mondstadt,
     * 2 Liyue, 3 Inazuma, 4 Sumeru, 5 Fontaine, 6 Natlan, 7 Nod-Krai,
     * 8 Snezhnaya), null for none (the Traveler, Manekin(a), Aloy, Skirk, Nicole).
     */
    region: number | null;
    /** The model's height class; null where the data has none (data before v7.2.9). */
    body: BodyType | null;
    /** The model's gender; null for the Traveler (either) and in data before v7.2.9. */
    gender: ModelGender | null;
    /** What the kit does for a team (hand-kept; empty for none and in data before v7.2.9). */
    roles: readonly RoleTag[];
}
export interface WeaponInfo {
    rarity: number;
    type: WeaponType;
    /** Item id: within a weapon type, higher is newer. */
    id: number;
    /** Highest level: 90, or 70 for 1-2 star weapons. */
    maxLevel: number;
}
export declare function characterInfo(key: string): CharacterInfo | undefined;
export declare function weaponInfo(key: string): WeaponInfo | undefined;
/** Every character key the data knows, sorted (the per-element Traveler keys and plain `Traveler`). */
export declare const CHARACTER_KEYS: readonly string[];
/** Every weapon key the data knows, sorted. */
export declare const WEAPON_KEYS: readonly string[];
