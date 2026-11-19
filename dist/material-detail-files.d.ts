/**
 * The material detail chunks as static imports, for bundlers. Generated from
 * MATERIAL_DETAIL_SHARDS and LANGUAGES; never edit by hand.
 */
import type { Language } from './language.ts';
type Chunk = () => Promise<{
    default: unknown;
}>;
/** Per language, the chunk loaders by shard. */
export declare const MATERIAL_DETAIL_FILES: Record<Language, Chunk[]>;
export {};
