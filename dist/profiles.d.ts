/**
 * A character's profile page, as the game's Profile tab shows it: title,
 * birthday, affiliation, Vision, constellation, description, voice actors and
 * the stories with the friendship level that unlocks each, by GOOD key, in
 * every language.
 *
 * Like the details (src/details.ts) the text comes in PROFILE_SHARDS chunks
 * per language, `data/text/profiles/<shard>-<lang>.json`; a character loads
 * one small chunk (plus English's where the language lacks a text):
 *
 *   const furina = await loadCharacterProfile('Furina', 'ja')
 *   furina?.constellation // the constellation's name in Japanese
 *   furina?.stories.map((s) => [s.title, s.friendship])
 *   gameTextLines(furina.stories[0].text)
 *
 * The Traveler's keys (`TravelerAnemo`…) share one profile per twin: pass
 * the twin (default 'F', Lumine). Descriptions and story texts keep the game's
 * line breaks and colour spans (read them with `gameTextLines`); the rest is
 * plain text.
 */
import type { ProfileFile } from './format.ts';
import type { TravelerGender } from './images.ts';
import type { Language } from './language.ts';
export { PROFILE_SHARDS, profileShard } from './profile-shard.ts';
export { gameTextLines, type GameTextRun } from './material-details.ts';
export interface ProfileStory {
    title: string;
    /** Newlines and `<color=#RRGGBB>…</color>` spans (see gameTextLines). */
    text: string;
    /** The friendship level that unlocks it; 0 when none does (open from the start, or by a quest alone). */
    friendship: number;
    /** The game's unlock lines ("Unlocks at Friendship Lv. 4", 'Complete "…"'); empty for an open story. */
    unlock: string[];
}
export interface CharacterProfile {
    /** "Endless Solo of Solitude"; '' when the game has none (the Traveler, Manekin(a)). */
    title: string;
    /** null for the Traveler and Manekin(a). */
    birthday: {
        month: number;
        day: number;
    } | null;
    /** "Court of Fontaine" */
    affiliation: string;
    /** The Vision's name as the profile shows it ("Hydro"; the Traveler's "None"). */
    vision: string;
    /** The constellation's name ("Animula Choragi"). */
    constellation: string;
    /** The one-line description under the name; newlines and colour spans like story texts. */
    description: string;
    voice: {
        en: string;
        zh: string;
        ja: string;
        ko: string;
    };
    /** In the game's order: Character Details, Character Story 1-5, the special item, the Vision. */
    stories: ProfileStory[];
}
type Entry = ProfileFile['characters'][string];
/** One entry decoded; a null text reads `fallback`'s (English), else ''. */
export declare function decodeProfile(entry: Entry, fallback?: Entry): CharacterProfile;
/** The data key of a GOOD character key: the Traveler's element keys share their twin's profile. */
export declare function profileKey(key: string, twin?: TravelerGender): string;
/**
 * A character's profile in a language, each text the language lacks in
 * English; undefined for a key the data doesn't know. The Traveler's keys
 * read `twin`'s profile.
 */
export declare function loadCharacterProfile(key: string, lang?: Language, twin?: TravelerGender): Promise<CharacterProfile | undefined>;
