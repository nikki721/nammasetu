/**
 * Photo storage in IndexedDB. Report photos are binary and can be hundreds of KB each, which would
 * exhaust localStorage's ~5 MB after a few dozen reports, so only a `photoId` is kept on the issue
 * (in localStorage, via dataService) and the image itself lives here.
 *
 * Every method rejects if IndexedDB is unavailable (e.g. some private modes); callers decide the fallback.
 */
import { room, sharedPhoto } from './shared';

const DB_NAME = 'nammasetu-photos';
const STORE = 'photos';

let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise<IDBDatabase>((resolve, reject) => {
    if (typeof indexedDB === 'undefined') return reject(new Error('NO_INDEXEDDB'));
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('IDB_OPEN_FAILED'));
    req.onblocked = () => reject(new Error('IDB_BLOCKED'));
  });
  dbPromise.catch(() => {
    dbPromise = null; // allow a later retry
  });
  return dbPromise;
}

async function run<T>(mode: IDBTransactionMode, work: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await openDb();
  return new Promise<T>((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const req = work(tx.objectStore(STORE));
    // For writes, wait for the transaction to commit, not just the request to succeed.
    tx.oncomplete = () => resolve(req.result);
    tx.onerror = () => reject(tx.error ?? new Error('IDB_TX_FAILED'));
    tx.onabort = () => reject(tx.error ?? new Error('IDB_TX_ABORTED'));
  });
}

export const photoStore = {
  put: (id: string, blob: Blob): Promise<unknown> => room ? sharedPhoto(id, blob) : run('readwrite', (s) => s.put(blob, id)),
  get: async (id: string): Promise<Blob | null> => room ? sharedPhoto(id) : ((await run<Blob | undefined>('readonly', (s) => s.get(id))) ?? null),
  remove: (id: string): Promise<unknown> => room ? Promise.resolve() : run('readwrite', (s) => s.delete(id)),
  clear: (): Promise<unknown> => run('readwrite', (s) => s.clear()),
  /** Asks the browser not to evict our data when the device is low on space. Best effort, never throws. */
  requestPersistence: async (): Promise<void> => {
    try {
      await navigator.storage?.persist?.();
    } catch {
      /* ignore */
    }
  },
};
