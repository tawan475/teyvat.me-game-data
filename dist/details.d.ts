/**
 * What the game says a character's talents and constellations, a weapon's
 * passive and an artifact set's bonuses do, by GOOD key, in every language.
 *
 * Like material details (src/material-details.ts) the text comes in
 * DETAIL_SHARDS chunks per language, `data/text/details/<shard>-<lang>.json`;
 * a key's chunk is `detailShard(key)`, so one character, weapon or set loads
 * one small chunk:
 *
 *   const kit = await loadCharacterDetail('HuTao', 'ja')
 *   kit?.talents[1].name // the Elemental Skill
 *   gameTextLines(kit.constellations[0].description)
 *
 * Descriptions keep the game's line breaks and colour spans (read them with
 * `gameTextLines`); names are plain text.
 */
import type { DetailFile } from './format.ts';
import type { Language } from './language.ts';
export { DETAIL_SHARDS, detailShard } from './detail-shard.ts';
export { gameTextLines, type GameTextRun } from './material-details.ts';
export interface DetailEntry {
    name: string;
    /** Newlines and `<color=#RRGGBB>…</color>` spans (see gameTextLines). */
    description: string;
}
/** One row of the game's Skill Attributes ("Skill DMG", "35.5% Max HP"). */
export interface TalentAttribute {
    label: string;
    /** Its value at talent levels 1-15 (index 0 = Lv. 1), or one value every level shares. */
    values: string[];
}
export interface CharacterDetail {
    /** Normal attack, Elemental Skill, Elemental Burst. */
    talents: DetailEntry[];
    /** Each talent's Skill Attributes, as `talents` (empty in data from before v7.1.33). */
    attributes: TalentAttribute[][];
    /** C1-C6; empty for a character without constellations (Manekin(a)). */
    constellations: DetailEntry[];
}
export interface WeaponDetail {
    /** The passive's name. */
    name: string;
    /** Its description at refinements 1-5 (index 0 = R1); one entry for a weapon that can't be refined. */
    refinements: string[];
    /** The weapon's own description (lore); '' when it has none. */
    lore: string;
}
export interface SetBonus {
    /** Pieces the bonus needs (1, 2 or 4). */
    pieces: number;
    description: string;
}
export interface SetDetail {
    /** Fewest pieces first. */
    bonuses: SetBonus[];
    /** Each piece's description (lore) by slot: flower, plume, sands, goblet, circlet; '' when none. */
    lore: string[];
}
/** One chunk, decoded. */
export interface Details {
    characters: Map<string, CharacterDetail>;
    weapons: Map<string, WeaponDetail>;
    sets: Map<string, SetDetail>;
}
/** One chunk's entries, decoded. */
export declare function decodeDetails(file: DetailFile): Details;
/**
 * A character's talents and constellations in a language (English where the
 * language lacks them); undefined for a key the data doesn't know.
 */
export declare function loadCharacterDetail(key: string, lang?: Language): Promise<CharacterDetail | undefined>;
/** A weapon's passive in a language; undefined for a weapon without one. */
export declare function loadWeaponDetail(key: string, lang?: Language): Promise<WeaponDetail | undefined>;
/** An artifact set's bonuses (fewest pieces first) and its pieces' lore in a language. */
export declare function loadSetDetail(key: string, lang?: Language): Promise<SetDetail | undefined>;
/** A talent attribute's value at a level (1-15; clamped), whether it varies or not. */
export declare function attributeAt(attribute: TalentAttribute, level: number): string;
