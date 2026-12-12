import { db } from './index.js';

/**
 * Run several write queries together.
 * The neon-http driver has no interactive transactions, but `db.batch` sends all
 * queries in one HTTP request and applies them atomically. Falls back to running
 * them one by one on drivers without batch support (local development).
 */
export async function runAll(queries: any[]) {
    if (queries.length === 0) return;
    const anyDb = db as any;
    if (typeof anyDb.batch === 'function') {
        await anyDb.batch(queries);
        return;
    }
    for (const q of queries) await q;
}
