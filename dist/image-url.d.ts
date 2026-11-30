/**
 * Where a game image loads from. Every name in data/ is the game's own
 * (from the dump); the files live on two hosts:
 *
 * - `IMAGE_HOST`, static.nanoka.cc (Hakushin's image host, CORS open):
 *   nearly every name. The ones it lacked at the last `pnpm images` check
 *   are `missing` in data/missing-images.json.
 * - `GI_CDN_HOST`, gi-cdn.ley-courier.workers.dev: of those, the `hosted`
 *   ones: static files (CORS open) publishing exactly that list.
 *
 * Anything else has no image: the app shows initials for ''. These two
 * constants are the only place the hosts are written; the scripts, the
 * tracker's components, its service worker and its preconnect read them.
 */
/** URL prefix of every game image: `${IMAGE_HOST}<name>.webp`. */
export declare const IMAGE_HOST = "https://static.nanoka.cc/assets/gi/";
/** URL prefix of the names IMAGE_HOST lacks that gi-cdn publishes (`hosted`). */
export declare const GI_CDN_HOST = "https://gi-cdn.ley-courier.workers.dev/ui/";
export interface ImageCoverage {
    /** Names the image host lacks. */
    missing: ReadonlySet<string>;
    /** Missing names gi-cdn serves. */
    hosted: ReadonlySet<string>;
}
/**
 * URL of a game image by name: `<host><name>.webp`, or `<giCdn><name>.webp`
 * for a name the host lacks that gi-cdn serves, or '' (no name, or no image
 * anywhere). Before the coverage is known (null) every name goes to the
 * host.
 */
export declare function imageUrlOf(name: string | undefined, coverage: ImageCoverage | null, host?: string, giCdn?: string): string;
/**
 * URL prefix of the web map's files on gi-cdn (src/map.ts): tiles at
 * `${MAP_HOST}<map id>/<rev>/tiles/<z>/<x>/<y>.webp`, each map's
 * `${MAP_HOST}<map id>/<rev>/index.json` (the top-zoom tiles that exist, as
 * `"c,r"`) and the floor pictures at `${MAP_HOST}floors/${FLOOR_REV}/<layer>.webp`.
 */
export declare const MAP_HOST = "https://gi-cdn.ley-courier.workers.dev/map/";
/** The floor pictures' revision on gi-cdn (the tile geometry's `floorRev`; a test keeps them equal). */
export declare const FLOOR_REV = "d1eb1fa2";
