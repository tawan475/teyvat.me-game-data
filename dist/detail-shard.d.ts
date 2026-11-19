/** Which chunk of data/text/details/ holds a key's text (src/details.ts). */
/** How many chunks each language's text is split into. */
export declare const DETAIL_SHARDS = 16;
/** The chunk a key's text is in: FNV-1a over its UTF-16 code units, mod DETAIL_SHARDS. */
export declare function detailShard(key: string): number;
