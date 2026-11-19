/** Which chunk of data/text/details/ holds a key's text (src/details.ts). */
/** How many chunks each language's text is split into. */
export const DETAIL_SHARDS = 16;
/** The chunk a key's text is in: FNV-1a over its UTF-16 code units, mod DETAIL_SHARDS. */
export function detailShard(key) {
    let hash = 0x811c9dc5;
    for (let i = 0; i < key.length; i++) {
        hash ^= key.charCodeAt(i);
        hash = Math.imul(hash, 0x01000193) >>> 0;
    }
    return hash % DETAIL_SHARDS;
}
