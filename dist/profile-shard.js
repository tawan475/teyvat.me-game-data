/** Which chunk of data/text/profiles/ holds a key's text (src/profiles.ts). */
/** How many chunks each language's text is split into (about two characters a chunk). */
export const PROFILE_SHARDS = 64;
/** The chunk a key's text is in: FNV-1a over its UTF-16 code units, mod PROFILE_SHARDS. */
export function profileShard(key) {
    let hash = 0x811c9dc5;
    for (let i = 0; i < key.length; i++) {
        hash ^= key.charCodeAt(i);
        hash = Math.imul(hash, 0x01000193) >>> 0;
    }
    return hash % PROFILE_SHARDS;
}
