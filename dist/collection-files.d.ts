/**
 * The collections' chunks as static imports, for bundlers. Generated from TOPICS
 * (src/collections.ts) and LANGUAGES; never edit by hand.
 */
import type { CollectionTopic } from './collections.ts';
import type { Language } from './language.ts';
type Chunk = () => Promise<{
    default: unknown;
}>;
export declare const DATA_FILES: Record<CollectionTopic, Chunk>;
export declare const TEXT_FILES: Record<Language, Record<CollectionTopic, Chunk>>;
export declare const SUMMARY_FILE: Chunk;
export {};
