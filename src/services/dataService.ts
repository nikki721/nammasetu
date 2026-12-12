import { room, sharedRead, sharedWrite } from './shared';
import { photoStore } from './photoStore';
import { seedAssignments, seedDepartments, seedInitiatives, seedIssues, seedNotifications, seedUsers, seedWorkers } from '../data/seed';
import type { CivicIssue, Department, Initiative, Notification, Role, User, WorkAssignment, Worker } from '../types';
import { storage } from './storage';

/**
 * Central data service. All pages read and write data through here,
 * using local storage by default or a separate shared demo room.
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
type Operations = { issues: CivicIssue[]; assignments: WorkAssignment[] };
const OPERATIONS_KEY = 'issueOperations';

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
  storage.remove(OPERATIONS_KEY);
  (Object.keys(seeds) as CollectionName[]).forEach((name) => storage.set(name, seeds[name]));
  storage.set('seedVersion', SEED_VERSION);
  // Photos of the reports we just replaced would be orphaned in IndexedDB.
  photoStore.clear().catch(() => undefined);
}

function readAll<K extends CollectionName>(name: K): CollectionMap[K][] {
  if (room) return (sharedRead(name) ?? seeds[name]) as CollectionMap[K][];
  ensureSeeded();
  if (name === 'issues' || name === 'assignments') {
    const operations = storage.get<Operations>(OPERATIONS_KEY);
    if (operations) return operations[name as keyof Operations] as CollectionMap[K][];
  }
  return storage.get<CollectionMap[K][]>(name) ?? [];
}

function writeAll<K extends CollectionName>(name: K, items: CollectionMap[K][]): boolean {
  if (room) return ['issues', 'assignments', 'notifications'].includes(name) && sharedWrite({ [name]: items });
  if (name === 'issues' || name === 'assignments') {
    return storage.set(OPERATIONS_KEY, { issues: readAll('issues'), assignments: readAll('assignments'), [name]: items });
  }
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

  /** Persist the report and its assignment together, then publish their changes. */
  saveIssueAssignment(issue: CivicIssue, assignment: WorkAssignment): void {
    const issues = readAll('issues');
    const assignments = readAll('assignments');
    const previousIssue = issues.find((entry) => entry.id === issue.id);
    if (!previousIssue) throw new Error('REPORT_MISSING');
    const previousAssignment = assignments.find((entry) => entry.id === assignment.id);
    const operations: Operations = {
      issues: issues.map((entry) => entry.id === issue.id ? issue : entry),
      assignments: previousAssignment
        ? assignments.map((entry) => entry.id === assignment.id ? assignment : entry)
        : [...assignments, assignment],
    };
    if (!(room ? sharedWrite(operations) : storage.set(OPERATIONS_KEY, operations))) throw new Error('STORAGE_FAILED');
    emit({ collection: 'issues', op: 'update', prev: previousIssue, next: issue });
    emit({ collection: 'assignments', op: previousAssignment ? 'update' : 'add', prev: previousAssignment, next: assignment });
  },

  /** Subscribe to data changes made through this service. Returns the unsubscribe function. */
  onChange(listener: (change: DataChange) => void): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },

  /** Demo sign-in: pick the first seeded user with this role. No real authentication. */
  getDemoUser(role: Role): User | undefined {
    return readAll('users').find((u) => u.role === role);
  },

  savedNearby: {
    get(userId: string): string[] {
      const ids = storage.get<Record<string, string[]>>('savedNearby')?.[userId];
      return Array.isArray(ids) ? ids : [];
    },
    toggle(userId: string, issueId: string): boolean {
      const all = storage.get<Record<string, string[]>>('savedNearby') ?? {};
      const ids = this.get(userId);
      const next = ids.includes(issueId) ? ids.filter((id) => id !== issueId) : [...ids, issueId];
      return storage.set('savedNearby', { ...all, [userId]: next });
    },
  },

  getSessionUserId(): string | null {
    if (room) return sessionStorage.getItem('roomUser');
    return storage.get<string>('sessionUserId');
  },
  setSessionUserId(id: string): void {
    if (room) return sessionStorage.setItem('roomUser', id);
    storage.set('sessionUserId', id);
  },
  clearSession(): void {
    if (room) return sessionStorage.removeItem('roomUser');
    storage.remove('sessionUserId');
  },

  /** Wipe prototype data and restore the seed. */
  resetDemoData(): void {
    if (room) return;
    storage.remove('savedNearby');
    storage.remove('seedVersion');
    ensureSeeded();
  },
};
