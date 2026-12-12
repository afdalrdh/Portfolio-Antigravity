import { createContext, useContext, useEffect, useRef, useState } from 'react';

/**
 * Tiny stale-while-revalidate data layer.
 * - On the server (prerender) and on first client render, data comes from the
 *   snapshot embedded in the HTML, so pages render instantly with real content.
 * - After mount, the client refetches once so admin edits show up without a rebuild.
 */
const DataContext = createContext({});
const cache = new Map();

// Number of hooks still waiting for their first data. The intro loader stays up until this is 0.
let waiting = 0;
const listeners = new Set();
const setWaiting = (n) => { waiting = n; listeners.forEach((fn) => fn(waiting)); };
export const isDataReady = () => waiting === 0;
/** Subscribe to the number of pages still loading (for the top progress bar). */
export function onWaitingChange(fn) { listeners.add(fn); return () => listeners.delete(fn); }

/** Load data into the cache ahead of time (on link hover / idle), so the next page opens instantly. */
const inflight = new Map();
export function prefetch(key, fetcher) {
    if (typeof window === 'undefined' || cache.has(key) || inflight.has(key)) return;
    const p = fetcher().then((data) => { cache.set(key, data); }).catch(() => {}).finally(() => inflight.delete(key));
    inflight.set(key, p);
}

export function DataProvider({ initial = {}, children }) {
    return <DataContext.Provider value={initial}>{children}</DataContext.Provider>;
}

export function useData(key, fetcher) {
    const initial = useContext(DataContext);
    const seeded = initial[key] ?? cache.get(key);
    const [state, setState] = useState(() => ({ data: seeded, error: null, loading: seeded === undefined }));
    const keyRef = useRef(key);

    useEffect(() => {
        let alive = true;
        keyRef.current = key;
        const known = initial[key] ?? cache.get(key);
        setState({ data: known, error: null, loading: known === undefined });
        let counted = known === undefined;
        if (counted) setWaiting(waiting + 1);
        const settle = () => { if (counted) { counted = false; setWaiting(waiting - 1); } };
        fetcher()
            .then((data) => {
                cache.set(key, data);
                if (alive && keyRef.current === key) setState({ data, error: null, loading: false });
            })
            .catch((error) => {
                if (alive && keyRef.current === key) setState((s) => ({ data: s.data, error, loading: false }));
            })
            .finally(settle);
        return () => {
            alive = false;
            settle();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [key]);

    return state;
}
