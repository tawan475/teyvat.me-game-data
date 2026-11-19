/**
 * The game's endgame modes as the client lists them: Spiral Abyss periods,
 * Imaginarium Theater and Stygian Onslaught seasons (data/endgame.json), with
 * their text in every language (data/text/endgame-<lang>.json):
 *
 *   const data = await loadEndgame()
 *   const text = await loadEndgameText('ja')
 *   text.get(`abyss.${period.id}.name`) // the Blessing of the Abyssal Moon
 *
 * Dates are the game's server-time strings; `endgameTime` reads one in a
 * server's time zone. Enemies are MonsterDescribe ids (`monsters`: icon and
 * Living Beings entry, see src/enemies.ts).
 */
import type { EndgameFile } from './format.ts';
import type { Language } from './language.ts';
export interface Lineup {
    /** MonsterDescribe id. */
    monster: number;
    /** Its level; 0 = the chamber's or act's own. */
    level: number;
    /**
     * The spawned monster's HP with 1 player: its entry's base × HP curve at the
     * level × the Abyss floor's HP bonus; 0 when unknown (every Theater lineup).
     */
    hp: number;
}
export interface AbyssChamber {
    chamber: number;
    level: number;
    /** First half, second half. */
    halves: Lineup[][];
}
export interface AbyssFloor {
    floor: number;
    /** Text keys `disorder.<id>`: DungeonLevelEntity `clientId`s, one per Ley Line Disorder line (an entity id can hold several). */
    disorders: number[];
    chambers: AbyssChamber[];
}
export interface AbyssPeriod {
    id: number;
    start: string;
    end: string;
    /** The blessing's icon. */
    icon: string;
    floors: AbyssFloor[];
}
export interface TheaterAct {
    act: number;
    /** As the game shows it (files before v7.1.40 hold one less). */
    level: number;
    /** RoleCombatLevel ids, one of which a run meets (`theaterLevels`). */
    levels: number[];
    /**
     * HP with 1 player of each lineup's enemies, in `levels` order (then the lineup's order); empty
     * when unknown (easier difficulties, seasons or acts without a multiplier).
     */
    hp: number[][];
}
export interface TheaterDifficulty {
    difficulty: number;
    acts: TheaterAct[];
    /** The hardest difficulty's extra bouts (empty elsewhere). */
    extra: TheaterAct[];
}
export interface TheaterSeason {
    id: number;
    start: string;
    end: string;
    /** "Pyro", "Hydro"…, the game's order. */
    elements: string[];
    /** GOOD keys. */
    opening: string[];
    guests: string[];
    difficulties: TheaterDifficulty[];
}
export interface StygianDifficulty {
    /** LeyLineDifficulty id: text `stygianDifficulty.<id>`. */
    difficulty: number;
    level: number;
    /** `stygianBosses` ids. */
    bosses: number[];
    /** Each boss's HP with 1 player, in `bosses` order; 0 when unknown. */
    hp: number[];
    /**
     * Per boss, in `bosses` order: true when `hp` is before this difficulty's
     * bonus (Fearless/Dire add one per boss and season that the data lacks).
     */
    beforeBonus: boolean[];
}
export interface StygianSeason {
    id: number;
    start: string;
    end: string;
    difficulties: StygianDifficulty[];
}
export interface StygianBoss {
    id: number;
    icon: string;
    /** The boss's own art (the game's Stygian screen: the boss on a purple swirl, 1024x1024); '' when none. */
    art: string;
    /** Its MonsterDescribe id; 0 when none is known. */
    monster: number;
    mechanics: number;
    recommendations: number;
}
export interface EndgameMonster {
    id: number;
    icon: string;
    /**
     * Its Living Beings entry (src/enemies.ts `byId`); for a kind the archive
     * lacks, its own entry (id = the kind's MonsterDescribe id, not listed in
     * `enemies`); 0 when it has no monster entry at all.
     */
    codex: number;
}
export interface Endgame {
    /** Newest first. */
    abyss: AbyssPeriod[];
    theater: TheaterSeason[];
    stygian: StygianSeason[];
    /** RoleCombatLevel id -> its enemies. */
    theaterLevels: ReadonlyMap<number, Lineup[]>;
    stygianBosses: ReadonlyMap<number, StygianBoss>;
    monsters: ReadonlyMap<number, EndgameMonster>;
    /** Inline icons (`{SPRITE_PRESET#<id>}` in texts) -> image name; their names are text `sprite.<id>`. */
    sprites: ReadonlyMap<number, string>;
    /** The Lunar Arcana in the game's order (I … XXII); empty before v7.2.7. */
    arcana: Arcanum[];
}
/**
 * A Lunar Arcanum, a card of the Theater's Lunar Mode. Text: `arcanum.<id>.name`
 * ("Lunar Arcanum VI: The Lovers"), `.title` ("The Lovers"), `.verse` (lines kept).
 */
export interface Arcanum {
    /** The game's id ("LOVERS"). */
    id: string;
    /** Its number, I … XXII as 1 … 22. */
    number: number;
    /** The card art (`UI_RoleCombat_Tarot_06`). */
    icon: string;
    /** The framed card picture the game shows (`UI_RoleCombat_Tarot_06_1`). */
    framed: string;
}
/** Decodes endgame.json (what loadEndgame does after loading it); seasons newest first. */
export declare function decodeEndgame(file: EndgameFile): Endgame;
export declare const loadEndgame: () => Promise<Endgame>;
/** Endgame text by key; `get` falls back to English. */
export interface EndgameText {
    get(key: string): string;
}
/** The endgame text in a language, English where it lacks a key ('' where English does too). */
export declare function loadEndgameText(lang?: Language): Promise<EndgameText>;
/** Hours each server's clock is ahead of UTC (the game's schedule dates are server time). */
export declare const SERVER_OFFSETS: {
    readonly asia: 8;
    readonly europe: 1;
    readonly america: -5;
    readonly cn: 8;
};
/**
 * A schedule date ("2026-10-16 04:00:00", server time) as a timestamp (ms) on
 * a server; NaN for a malformed string.
 */
export declare function endgameTime(date: string, server?: keyof typeof SERVER_OFFSETS): number;
