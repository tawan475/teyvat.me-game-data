/**
 * Image names for characters, weapons, artifacts and a few items, from the
 * game data (data/images.json). Imported
 * statically (about 12 KB gzipped) so the app resolves an image
 * synchronously; everything else in this package loads lazily. Where the
 * images are served from is the app's business (apps/tracker/src/lib/assets.ts).
 */
import type { ArtifactSlot, Element } from './format.ts';
export type { ArtifactSlot } from './format.ts';
export type TravelerGender = 'F' | 'M';
export interface CharacterImages {
    /** Portrait; '' for Traveler keys (see travelerIcon). */
    icon: string;
    /** Namecard banner; '' when the character has none (Traveler, Manekin). */
    namecard: string;
    /** Normal attack, elemental skill and burst talent icons. */
    attack: string;
    skill: string;
    burst: string;
    /** C1–C6; empty for Manekin(a), who has no constellations. */
    constellations: readonly string[];
    /** Wish splash art (full-body); '' for Traveler keys (see travelerArt). */
    gacha: string;
    /** Side icon (the round party portrait); '' for Traveler keys (see travelerArt). */
    side: string;
}
/** Image names for a GOOD character key (one per Traveler element: `TravelerAnemo`…). */
export declare function characterImages(key: string): CharacterImages | undefined;
/** The Traveler twin's portrait. */
export declare function travelerIcon(gender: TravelerGender): string;
/** The Traveler twin's wish splash art and side icon. */
export declare function travelerArt(gender: TravelerGender): {
    gacha: string;
    side: string;
};
/**
 * An element's icon: the one the game puts beside the element's name in text
 * (`UI_Buff_Element02_*`, in the element's colours with a dark rim).
 */
export declare function elementImage(element: Element): string | undefined;
/** [icon, ascended icon] for a GOOD weapon key. */
export declare function weaponImages(key: string): readonly [icon: string, awaken: string] | undefined;
/**
 * Piece icon of an artifact set's slot ('' when the set has no such piece).
 * The piece's name: `loadArtifactNames()` (`@gdt/game-data`).
 */
export declare function artifactImage(setKey: string, slot: ArtifactSlot): string | undefined;
/** Any piece of the set (flower first), for set-level badges. */
export declare function artifactSetImage(setKey: string): string | undefined;
/** Icon of the few items the app shows without the material index (Mora, Primogem…). */
export declare function itemImage(key: string): string | undefined;
/** Every image name in data/images.json (for the coverage check). */
export declare function allImageNames(): Set<string>;
