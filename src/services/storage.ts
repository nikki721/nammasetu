/** Thin, safe wrapper around localStorage. Replace internals when a backend arrives. */

const PREFIX = 'nammasetu:';

/** Fired on `window` after every successful write, so mounted screens can re-read shared data (see hooks/useDataVersion). Other tabs get the browser's own `storage` event. */
export const DATA_CHANGED_EVENT = 'nammasetu:data-changed';

function announceChange(): void {
  if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') window.dispatchEvent(new Event(DATA_CHANGED_EVENT));
}

export const storage = {
  get<T>(key: string): T | null {
    try {
      const raw = window.localStorage.getItem(PREFIX + key);
      return raw ? (JSON.parse(raw) as T) : null;
    } catch {
      return null;
    }
  },
  /** Returns false if the value could not be saved (storage full or unavailable). */
  set<T>(key: string, value: T): boolean {
    try {
      window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
      announceChange();
      return true;
    } catch {
      return false;
    }
  },
  remove(key: string): void {
    try {
      window.localStorage.removeItem(PREFIX + key);
      announceChange();
    } catch {
      /* ignore */
    }
  },
};
