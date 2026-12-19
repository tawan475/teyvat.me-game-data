/** Caches a loader's promise; a failed load is forgotten so the next call retries. */
export declare function once<T>(load: () => Promise<T>): () => Promise<T>;
