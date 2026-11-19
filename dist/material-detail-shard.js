/** Which chunk of data/text/material-details/ holds a material key's text (src/material-details.ts). */
/** How many chunks each language's text is split into. */
export const MATERIAL_DETAIL_SHARDS = 32;
/** The chunk a key's text is in: FNV-1a over its UTF-16 code units, mod MATERIAL_DETAIL_SHARDS. */
export function materialDetailShard(key) {
    let hash = 0x811c9dc5;
    for (let i = 0; i < key.length; i++) {
        hash ^= key.charCodeAt(i);
        hash = Math.imul(hash, 0x01000193) >>> 0;
    }
    return hash % MATERIAL_DETAIL_SHARDS;
}
