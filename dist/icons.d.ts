import type { MaterialIndexEntry } from './format.ts';
/** Item id of a material index entry. */
export declare function entryId(entry: MaterialIndexEntry): number;
/** Game icon name of a material index entry (`UI_ItemIcon_104013`, …). */
export declare function entryIcon(entry: MaterialIndexEntry): string;
/**
 * The material index's keys in the order its per-key columns follow
 * (`rarity`, the names in `text/materials-<lang>.json`): UTF-16 code unit
 * order. Sorted here rather than taken in `Object.keys` order, which lists
 * integer-like keys first.
 */
export declare function indexKeys(materials: Record<string, MaterialIndexEntry>): string[];
/**
 * Key -> value of a per-key column of the material index (`rarity`, a names
 * list); empty when the column is missing or its length doesn't match.
 */
export declare function indexColumn<T>(materials: Record<string, MaterialIndexEntry>, values: ArrayLike<T> | undefined): Map<string, T>;
