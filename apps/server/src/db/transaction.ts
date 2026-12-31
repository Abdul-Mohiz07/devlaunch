import type { DatabaseSync } from 'node:sqlite';

/**
 * Runs `work` in one transaction: one disk sync for all of its writes, and all or nothing.
 *
 * SQLite rolls a transaction back by itself after some errors (a full disk, an I/O error). A plain ROLLBACK then
 * fails with "no transaction is active" and hides the real error, so the startup message and the logs would name
 * the wrong cause. Here the original error always reaches the caller.
 *
 * `work` must be synchronous: an `await` inside a transaction would let other requests write into it.
 *
 * IMMEDIATE by default: the write lock is taken at BEGIN, where busy_timeout waits for another process (reminder.js)
 * to finish. A DEFERRED transaction that reads first and then writes cannot wait: SQLite answers "database is locked"
 * at once when another connection holds the write lock or has committed since the read.
 */
export function withTransaction<T>(db: DatabaseSync, work: () => T, mode: 'DEFERRED' | 'IMMEDIATE' = 'IMMEDIATE'): T {
  db.exec(mode === 'IMMEDIATE' ? 'BEGIN IMMEDIATE' : 'BEGIN');
  try {
    const result = work();
    if (result && typeof (result as { then?: unknown }).then === 'function') {
      throw new Error('A transaction cannot wait for asynchronous work.');
    }
    db.exec('COMMIT');
    return result;
  } catch (err) {
    try {
      db.exec('ROLLBACK');
    } catch {
      // SQLite has already rolled it back
    }
    throw err;
  }
}
