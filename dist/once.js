/** Caches a loader's promise; a failed load is forgotten so the next call retries. */
export function once(load) {
    let promise;
    return () => (promise ??= load().catch((error) => {
        promise = undefined;
        throw error;
    }));
}
