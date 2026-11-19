/** Item id of a material index entry. */
export function entryId(entry) {
    return typeof entry === 'number' ? entry : entry[0];
}
/** Game icon name of a material index entry (`UI_ItemIcon_104013`, …). */
export function entryIcon(entry) {
    if (typeof entry === 'number')
        return `UI_ItemIcon_${entry}`;
    const icon = entry[1];
    return typeof icon === 'number' ? `UI_ItemIcon_${icon}` : icon;
}
/**
 * The material index's keys in the order its per-key columns follow
 * (`rarity`, the names in `text/materials-<lang>.json`): UTF-16 code unit
 * order. Sorted here rather than taken in `Object.keys` order, which lists
 * integer-like keys first.
 */
export function indexKeys(materials) {
    return Object.keys(materials).sort();
}
/**
 * Key -> value of a per-key column of the material index (`rarity`, a names
 * list); empty when the column is missing or its length doesn't match.
 */
export function indexColumn(materials, values) {
    const keys = indexKeys(materials);
    if (values?.length !== keys.length)
        return new Map();
    return new Map(keys.map((key, i) => [key, values[i]]));
}
