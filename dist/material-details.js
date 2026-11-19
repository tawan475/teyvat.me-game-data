/**
 * What the game's item detail panel shows under a material's name: its type
 * line ("Character EXP Material"), its description and its "Source" lines,
 * by GOOD material key, in every language.
 *
 * The text is big (about 1.6 MB of English for every key the material index
 * holds), so it comes in MATERIAL_DETAIL_SHARDS chunks per language,
 * `data/text/material-details/<shard>-<lang>.json`; a key's chunk is
 * `materialDetailShard(key)`, so one item loads one small chunk:
 *
 *   const detail = await loadMaterialDetail('HerosWit', 'ja')
 *   detail?.type // the type line
 *   gameTextLines(detail.description) // lines of runs, the coloured ones marked
 *
 * Descriptions keep the game's line breaks (real newlines) and its colour
 * spans as `<color=#RRGGBB>…</color>`; every other piece of markup is
 * resolved at build time (`{NICKNAME}` reads as the Traveler, `{M#…}{F#…}`
 * as "he/she", the PC branch of `{LAYOUT_PC#…}`). Type lines and sources are
 * plain text.
 */
import { MATERIAL_DETAIL_FILES } from "./material-detail-files.js";
import { materialDetailShard } from "./material-detail-shard.js";
export { MATERIAL_DETAIL_SHARDS, materialDetailShard } from "./material-detail-shard.js";
const COLOR_SPAN = /<color=(#[0-9A-F]{6})>(.*?)<\/color>/g;
/**
 * A description as lines of runs, ready to render as text nodes (no HTML):
 * one entry per line break, each line the runs between colour spans. Empty
 * lines are kept (the game shows them as gaps).
 */
export function gameTextLines(text) {
    if (!text)
        return [];
    return text.split('\n').map((line) => {
        const runs = [];
        let last = 0;
        for (const match of line.matchAll(COLOR_SPAN)) {
            if (match.index > last)
                runs.push({ text: line.slice(last, match.index) });
            if (match[2])
                runs.push({ text: match[2], color: match[1] });
            last = match.index + match[0].length;
        }
        if (last < line.length)
            runs.push({ text: line.slice(last) });
        return runs;
    });
}
/** One chunk's entries as MaterialDetails. */
export function decodeMaterialDetails(file) {
    const out = new Map();
    for (const [key, [type, description, sources]] of Object.entries(file.details)) {
        out.set(key, { type, description, sources: sources ?? [] });
    }
    return out;
}
const chunks = new Map();
function chunk(lang, shard) {
    const id = `${shard}-${lang}`;
    let found = chunks.get(id);
    if (!found) {
        const load = (MATERIAL_DETAIL_FILES[lang] ?? MATERIAL_DETAIL_FILES.en)[shard];
        found = load().then((module) => decodeMaterialDetails(module.default));
        // A failed load (offline) may be retried later.
        found.catch(() => chunks.delete(id));
        chunks.set(id, found);
    }
    return found;
}
/**
 * A material's type line, description and sources in a language (its chunk
 * of data/text/material-details/, loaded once). A key the language has no
 * text for reads English; undefined when English has none either (a key the
 * index doesn't know, or one kept from an older build).
 */
export async function loadMaterialDetail(key, lang = 'en') {
    const shard = materialDetailShard(key);
    const found = (await chunk(lang, shard)).get(key);
    if (found || lang === 'en')
        return found;
    return (await chunk('en', shard)).get(key);
}
