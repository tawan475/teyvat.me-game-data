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
import { PROFILE_FILES } from "./profile-files.js";
import { profileShard } from "./profile-shard.js";
export { PROFILE_SHARDS, profileShard } from "./profile-shard.js";
export { gameTextLines } from "./material-details.js";
const chunks = new Map();
function chunk(lang, shard) {
    const id = `${shard}-${lang}`;
    let found = chunks.get(id);
    if (!found) {
        const load = (PROFILE_FILES[lang] ?? PROFILE_FILES.en)[shard];
        found = load().then((module) => new Map(Object.entries(module.default.characters)));
        // A failed load (offline) may be retried later.
        found.catch(() => chunks.delete(id));
        chunks.set(id, found);
    }
    return found;
}
/** One entry decoded; a null text reads `fallback`'s (English), else ''. */
export function decodeProfile(entry, fallback) {
    const [title, birthday, affiliation, vision, constellation, description, voice, stories] = entry;
    const [, , , , , , fallbackVoice, fallbackStories] = fallback ?? [];
    const or = (text, english) => text ?? english ?? '';
    const story = ([name, body, friendship, unlock], i) => {
        const english = fallbackStories?.[i];
        return {
            title: or(name, english?.[0]),
            text: or(body, english?.[1]),
            friendship,
            unlock: unlock.map((line, j) => or(line, english?.[3][j])),
        };
    };
    return {
        title: or(title, fallback?.[0]),
        birthday: birthday ? { month: birthday[0], day: birthday[1] } : null,
        affiliation: or(affiliation, fallback?.[2]),
        vision: or(vision, fallback?.[3]),
        constellation: or(constellation, fallback?.[4]),
        description: or(description, fallback?.[5]),
        voice: {
            en: or(voice[0], fallbackVoice?.[0]),
            zh: or(voice[1], fallbackVoice?.[1]),
            ja: or(voice[2], fallbackVoice?.[2]),
            ko: or(voice[3], fallbackVoice?.[3]),
        },
        stories: stories.map(story),
    };
}
const hasGaps = ([title, , affiliation, vision, constellation, description, voice, stories,]) => [title, affiliation, vision, constellation, description, ...voice].includes(null) ||
    stories.some(([name, body, , unlock]) => name === null || body === null || unlock.includes(null));
/** The data key of a GOOD character key: the Traveler's element keys share their twin's profile. */
export function profileKey(key, twin = 'F') {
    return /^Traveler(?:[A-Z][a-z]+)?$/.test(key) ? `Traveler${twin}` : key;
}
/**
 * A character's profile in a language, each text the language lacks in
 * English; undefined for a key the data doesn't know. The Traveler's keys
 * read `twin`'s profile.
 */
export async function loadCharacterProfile(key, lang = 'en', twin = 'F') {
    const id = profileKey(key, twin);
    const shard = profileShard(id);
    const found = (await chunk(lang, shard)).get(id);
    if (lang === 'en')
        return found && decodeProfile(found);
    if (found && !hasGaps(found))
        return decodeProfile(found);
    const english = (await chunk('en', shard)).get(id);
    if (!found)
        return english && decodeProfile(english);
    return decodeProfile(found, english);
}
