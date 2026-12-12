import { seedAssignments, seedIssues, seedNotifications } from '../data/seed';
import { DATA_CHANGED_EVENT } from './storage';

function activeRoom() {
  if (typeof location === 'undefined') return '';
  const invite = location.hash.match(/^#room=([a-f0-9]{64})$/);
  if (invite) {
    sessionStorage.setItem('demoRoom', invite[1]);
    sessionStorage.removeItem('roomUser');
    history.replaceState(null, '', location.pathname);
  }
  return sessionStorage.getItem('demoRoom') ?? '';
}

export const room = activeRoom();
export const inviteLink = room ? location.origin + '/get-started#room=' + room : '';

export function changeRoom(create: boolean) {
  if (create) {
    const bytes = crypto.getRandomValues(new Uint8Array(32));
    const token = Array.from(bytes, n => n.toString(16).padStart(2, '0')).join('');
    sessionStorage.setItem('demoRoom', token);
  } else sessionStorage.removeItem('demoRoom');
  sessionStorage.removeItem('roomUser');
  location.replace('/get-started');
}

let state = { issues: seedIssues, assignments: seedAssignments, notifications: seedNotifications };
let version = -1;
let pending = false;
let syncing = false;
let conflict = false;
const headers = () => ({ Authorization: 'Bearer ' + room, 'X-Version': String(version) });
const announce = () => window.dispatchEvent(new Event(DATA_CHANGED_EVENT));

export function sharedRead(name: string) {
  if (!room || !Object.hasOwn(state, name)) return undefined;
  return structuredClone(state[name as keyof typeof state]);
}

export function sharedWrite(patch: Partial<typeof state>) {
  if (conflict || version < 0) return false;
  state = { ...state, ...patch };
  pending = true;
  message('Saving shared changes…');
  announce();
  queueMicrotask(sync);
  return true;
}

export async function sharedPhoto(id: string, body?: Blob) {
  const response = await fetch('/api/shared', {
    method: body ? 'PUT' : 'GET', headers: { ...headers(), 'X-Photo-Id': id }, body,
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) throw new Error('Photo unavailable');
  return body ? null : response.blob();
}

function message(text: string) {
  const banner = document.getElementById('sync-status');
  if (banner) banner.textContent = text;
}

async function sync() {
  if (syncing || conflict) return;
  syncing = true;
  const before = state;
  const writing = pending;
  try {
    const response = await fetch('/api/shared', {
      method: writing ? 'PUT' : 'GET', headers: headers(),
      body: writing ? JSON.stringify(before) : undefined, signal: AbortSignal.timeout(10000),
    });
    if (response.status === 409) {
      conflict = true;
      message('Another device saved first. Your latest change was not saved. Reload and retry.');
      return;
    }
    if (!response.ok || ![200, 204].includes(response.status)) throw new Error();
    if (writing) {
      version++;
      pending = before !== state;
    } else if (response.status === 200) {
      const next = await response.json();
      if (pending) return;
      version = Number(response.headers.get('X-Version'));
      if (version) state = next;
      announce();
    }
    message(pending ? 'Saving shared changes…' : '');
  } catch {
    message('Shared demo unavailable. Retrying… Keep this tab open until changes are saved.');
  } finally {
    syncing = false;
    if (pending && before !== state) queueMicrotask(sync);
  }
}

export async function startSharing() {
  if (!room) return;
  const banner = document.createElement('div');
  banner.id = 'sync-status';
  banner.setAttribute('role', 'alert');
  banner.className = 'sticky top-0 z-50 bg-paper text-center text-critical-text';
  document.body.prepend(banner);
  window.addEventListener('beforeunload', event => {
    if (pending && !conflict) event.preventDefault();
  });
  await sync();
  window.setInterval(sync, 1500);
}
