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
const lineup = ([monster, level, hp]) => ({ monster, level, hp: hp ?? 0 });
const abyssPeriod = ([id, start, end, icon, floors]) => ({
    id,
    start,
    end,
    icon,
    floors: floors.map(([floor, disorders, chambers]) => ({
        floor,
        disorders,
        chambers: chambers.map(([chamber, level, halves]) => ({
            chamber,
            level,
            halves: halves.map((half) => half.map(lineup)),
        })),
    })),
});
const act = ([n, level, levels, hp]) => ({
    act: n,
    level,
    levels,
    hp: hp ?? [],
});
const theaterSeason = ([id, start, end, elements, opening, guests, difficulties,]) => ({
    id,
    start,
    end,
    elements,
    opening,
    guests,
    difficulties: difficulties.map(([difficulty, acts, extra]) => ({
        difficulty,
        acts: acts.map(act),
        extra: extra.map(act),
    })),
});
const stygianSeason = ([id, start, end, difficulties]) => ({
    id,
    start,
    end,
    difficulties: difficulties.map(([difficulty, level, bosses, hp, before]) => ({
        difficulty,
        level,
        bosses,
        hp: bosses.map((_, i) => hp?.[i] ?? 0),
        beforeBonus: bosses.map((_, i) => !!before?.[i]),
    })),
});
/** Decodes endgame.json (what loadEndgame does after loading it); seasons newest first. */
export function decodeEndgame(file) {
    return {
        abyss: file.abyss.map(abyssPeriod).reverse(),
        theater: file.theater.map(theaterSeason).reverse(),
        stygian: file.stygian.map(stygianSeason).reverse(),
        theaterLevels: new Map(file.theaterLevels.map(([id, enemies]) => [id, enemies.map(lineup)])),
        stygianBosses: new Map(file.stygianBosses.map(([id, icon, monster, mechanics, recommendations, art]) => [
            id,
            { id, icon, art: art ?? '', monster, mechanics, recommendations },
        ])),
        monsters: new Map(file.monsters.map(([id, icon, codex]) => [id, { id, icon, codex }])),
        sprites: new Map(file.sprites ?? []),
        arcana: (file.arcana ?? []).map(([id, number, icon]) => ({
            id,
            number,
            icon,
            framed: `${icon}_1`,
        })),
    };
}
function once(load) {
    let promise;
    return () => (promise ??= load().catch((error) => {
        promise = undefined;
        throw error;
    }));
}
export const loadEndgame = once(async () => {
    const file = (await import('../data/endgame.json')).default;
    return decodeEndgame(file);
});
const textFiles = {
    en: () => import('../data/text/endgame-en.json'),
    'zh-CN': () => import('../data/text/endgame-zh-CN.json'),
    'zh-TW': () => import('../data/text/endgame-zh-TW.json'),
    ja: () => import('../data/text/endgame-ja.json'),
    ko: () => import('../data/text/endgame-ko.json'),
    es: () => import('../data/text/endgame-es.json'),
    fr: () => import('../data/text/endgame-fr.json'),
    ru: () => import('../data/text/endgame-ru.json'),
    th: () => import('../data/text/endgame-th.json'),
    vi: () => import('../data/text/endgame-vi.json'),
    de: () => import('../data/text/endgame-de.json'),
    id: () => import('../data/text/endgame-id.json'),
    pt: () => import('../data/text/endgame-pt.json'),
    it: () => import('../data/text/endgame-it.json'),
    tr: () => import('../data/text/endgame-tr.json'),
};
const textCache = new Map();
function textFile(lang) {
    let found = textCache.get(lang);
    if (!found) {
        found = (textFiles[lang] ?? textFiles.en)().then((m) => m.default);
        found.catch(() => textCache.delete(lang));
        textCache.set(lang, found);
    }
    return found;
}
/** The endgame text in a language, English where it lacks a key ('' where English does too). */
export async function loadEndgameText(lang = 'en') {
    const [own, en] = await Promise.all([textFile(lang), lang === 'en' ? null : textFile('en')]);
    return { get: (key) => own[key] ?? en?.[key] ?? '' };
}
/** Hours each server's clock is ahead of UTC (the game's schedule dates are server time). */
export const SERVER_OFFSETS = { asia: 8, europe: 1, america: -5, cn: 8 };
/**
 * A schedule date ("2026-10-16 04:00:00", server time) as a timestamp (ms) on
 * a server; NaN for a malformed string.
 */
export function endgameTime(date, server = 'asia') {
    const match = /^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2}):(\d{2})$/.exec(date);
    if (!match)
        return Number.NaN;
    const [, y, mo, d, h, mi, s] = match.map(Number);
    return Date.UTC(y, mo - 1, d, h - SERVER_OFFSETS[server], mi, s);
}
