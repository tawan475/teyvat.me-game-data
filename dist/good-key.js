/**
 * GOOD keys (Genshin Open Object Description): how a name from the game's
 * text map becomes the key irminsul exports and the tracker stores.
 *
 * `toGoodKey` is a copy of the tracker's (`packages/shared/src/good.ts` in
 * genshin-data-tracker, also duplicated in the old backend and frontend).
 * The copies must agree: test/good-key.test.ts pins this one to the same
 * examples, and the tracker's own test runs both over the same names. Change
 * them together.
 */
/**
 * Converts an in-game name into a GOOD PascalCase key: drop every symbol,
 * capitalise each word, join without spaces.
 *
 * - "Gladiator's Finale" -> "GladiatorsFinale"
 * - "Spirit Locket of Boreas" -> "SpiritLocketOfBoreas"
 * - '"The Catch"' -> "TheCatch"
 */
export function toGoodKey(name) {
    if (!name)
        return '';
    return name
        .replace(/[^a-zA-Z0-9\s]/g, '')
        .split(/\s+/)
        .filter((word) => word.length > 0)
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join('');
}
/**
 * The key irminsul (Rust, `src/good.rs`) makes from a name: it treats only a
 * plain space as a word break. The build warns where it differs from
 * `toGoodKey`, so such a key can be fixed by hand.
 */
export function irminsulKey(name) {
    let key = '';
    let capitalize = true;
    for (const c of name) {
        if (/[A-Za-z0-9]/.test(c)) {
            key += capitalize ? c.toUpperCase() : c;
            capitalize = false;
        }
        else if (c === ' ') {
            capitalize = true;
        }
    }
    return key;
}
