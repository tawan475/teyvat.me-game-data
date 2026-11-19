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
import type { MaterialDetailFile } from './format.ts';
import type { Language } from './language.ts';
export { MATERIAL_DETAIL_SHARDS, materialDetailShard } from './material-detail-shard.ts';
export interface MaterialDetail {
    /** The type line under the name ("Character EXP Material"); '' when the game has none. */
    type: string;
    /** The description: newlines and `<color=#RRGGBB>…</color>` spans (see gameTextLines); '' when none. */
    description: string;
    /** The "Source" lines, in the game's order; empty when the game lists none. */
    sources: string[];
}
/** One run of a description line: its text, and the game's colour for it when it has one. */
export interface GameTextRun {
    text: string;
    /** `#RRGGBB` */
    color?: string;
}
/**
 * A description as lines of runs, ready to render as text nodes (no HTML):
 * one entry per line break, each line the runs between colour spans. Empty
 * lines are kept (the game shows them as gaps).
 */
export declare function gameTextLines(text: string): GameTextRun[][];
/** One chunk's entries as MaterialDetails. */
export declare function decodeMaterialDetails(file: MaterialDetailFile): Map<string, MaterialDetail>;
/**
 * A material's type line, description and sources in a language (its chunk
 * of data/text/material-details/, loaded once). A key the language has no
 * text for reads English; undefined when English has none either (a key the
 * index doesn't know, or one kept from an older build).
 */
export declare function loadMaterialDetail(key: string, lang?: Language): Promise<MaterialDetail | undefined>;
