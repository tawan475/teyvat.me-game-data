/** Which chunk of data/text/profiles/ holds a key's text (src/profiles.ts). */
/** How many chunks each language's text is split into (about two characters a chunk). */
export declare const PROFILE_SHARDS = 64;
/** The chunk a key's text is in: FNV-1a over its UTF-16 code units, mod PROFILE_SHARDS. */
export declare function profileShard(key: string): number;
