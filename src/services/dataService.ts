import { photoStore } from './photoStore';
import { seedAssignments, seedDepartments, seedInitiatives, seedIssues, seedNotifications, seedUsers, seedWorkers } from '../data/seed';
import type { CivicIssue, Department, Initiative, Notification, Role, User, WorkAssignment, Worker } from '../types';
import { storage } from './storage';

/**
 * Central data service. All pages read and write data through here,
 * never through localStorage directly. When a real backend is added,
 * only this file (and storage.ts) should need to change.
 */

const SEED_VERSION = 5;

interface CollectionMap {
  users: User;
  departments: Department;
  workers: Worker;
  issues: CivicIssue;
  assignments: WorkAssignment;
  notifications: Notification;
  initiatives: Initiative;
}

type CollectionName = keyof CollectionMap;

/**
 * Emitted after every successful add / update / remove, in this tab. Services (for example the
 * notification service) subscribe with `dataService.onChange`. Seeding and resetting do not emit.
 */
export interface DataChange<K extends CollectionName = CollectionName> {
  collection: K;
  op: 'add' | 'update' | 'remove';
  /** The record before the change (update, remove). */
  prev?: CollectionMap[K];
  /** The record after the change (add, update). */
  next?: CollectionMap[K];
}

const listeners = new Set<(change: DataChange) => void>();

function emit(change: DataChange): void {
  listeners.forEach((listener) => {
    try {
      listener(change);
    } catch {
      /* a failing subscriber must never break saving data */
    }
  });
}

const seeds: { [K in CollectionName]: CollectionMap[K][] } = {
  users: seedUsers,
  departments: seedDepartments,
  workers: seedWorkers,
  issues: seedIssues,
  assignments: seedAssignments,
  notifications: seedNotifications,
  initiatives: seedInitiatives,
};

/** Seed once; reseed automatically if SEED_VERSION is bumped. */
function ensureSeeded(): void {
  if (storage.get<number>('seedVersion') === SEED_VERSION) return;
  (Object.keys(seeds) as CollectionName[]).forEach((name) => storage.set(name, seeds[name]));
  storage.set('seedVersion', SEED_VERSION);
  // Photos of the reports we just replaced would be orphaned in IndexedDB.
  photoStore.clear().catch(() => undefined);
}

function readAll<K extends CollectionName>(name: K): CollectionMap[K][] {
  ensureSeeded();
  return storage.get<CollectionMap[K][]>(name) ?? [];
}

function writeAll<K extends CollectionName>(name: K, items: CollectionMap[K][]): boolean {
  return storage.set(name, items);
}

function makeCollection<K extends CollectionName>(name: K) {
  type Item = CollectionMap[K];
  return {
    getAll: (): Item[] => readAll(name),
    getById: (id: string): Item | undefined => readAll(name).find((i) => i.id === id),
    /** Throws `Error('STORAGE_FAILED')` if the browser could not save (e.g. storage full). */
    add: (item: Item): Item => {
      if (!writeAll(name, [...readAll(name), item])) throw new Error('STORAGE_FAILED');
      emit({ collection: name, op: 'add', next: item } as DataChange);
      return item;
    },
    update: (id: string, patch: Partial<Item>): Item | undefined => {
      let previous: Item | undefined;
      let updated: Item | undefined;
      const next = readAll(name).map((i) => {
        if (i.id !== id) return i;
        previous = i;
        updated = { ...i, ...patch };
        return updated;
      });
      if (writeAll(name, next) && previous && updated) emit({ collection: name, op: 'update', prev: previous, next: updated } as DataChange);
      return updated;
    },
    remove: (id: string): void => {
      const previous = readAll(name).find((i) => i.id === id);
      if (writeAll(name, readAll(name).filter((i) => i.id !== id)) && previous) emit({ collection: name, op: 'remove', prev: previous } as DataChange);
    },
  };
}

export const dataService = {
  users: makeCollection('users'),
  departments: makeCollection('departments'),
  workers: makeCollection('workers'),
  issues: makeCollection('issues'),
  assignments: makeCollection('assignments'),
  notifications: makeCollection('notifications'),
  initiatives: makeCollection('initiatives'),

  /** Subscribe to data changes made through this service. Returns the unsubscribe function. */
  onChange(listener: (change: DataChange) => void): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },

  /** Demo sign-in: pick the first seeded user with this role. No real authentication. */
  getDemoUser(role: Role): User | undefined {
    return readAll('users').find((u) => u.role === role);
  },

  getSessionUserId(): string | null {
    return storage.get<string>('sessionUserId');
  },
  setSessionUserId(id: string): void {
    storage.set('sessionUserId', id);
  },
  clearSession(): void {
    storage.remove('sessionUserId');
  },

  /** Wipe prototype data and restore the seed. */
  resetDemoData(): void {
    storage.remove('seedVersion');
    ensureSeeded();
  },
};
