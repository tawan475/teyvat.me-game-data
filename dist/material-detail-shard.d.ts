/** Which chunk of data/text/material-details/ holds a material key's text (src/material-details.ts). */
/** How many chunks each language's text is split into. */
export declare const MATERIAL_DETAIL_SHARDS = 32;
/** The chunk a key's text is in: FNV-1a over its UTF-16 code units, mod MATERIAL_DETAIL_SHARDS. */
export declare function materialDetailShard(key: string): number;
