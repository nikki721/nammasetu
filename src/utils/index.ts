import type { AssignmentStatus, IssueCategory, IssueStatus, Language, Role, Severity } from '../types';

/** Join class names, skipping falsy values. */
export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}

export function formatDate(iso: string, language: Language = 'en'): string {
  return new Date(iso).toLocaleDateString(language === 'kn' ? 'kn-IN' : 'en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

/** "22 Nov 2026, 3:30 pm" */
export function formatDateTime(iso: string, language: Language = 'en'): string {
  return new Date(iso).toLocaleString(language === 'kn' ? 'kn-IN' : 'en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export const roleHome: Record<Role, string> = {
  citizen: '/citizen',
  worker: '/worker',
  admin: '/admin',
};

export const roleLabel: Record<Role, string> = {
  citizen: 'Citizen',
  worker: 'Worker',
  admin: 'Administrator',
};

export type Tone = 'pending' | 'critical' | 'done' | 'neutral';

export const statusMeta: Record<IssueStatus, { label: string; tone: Tone }> = {
  reported: { label: 'Reported', tone: 'pending' },
  under_review: { label: 'Under review', tone: 'pending' },
  assigned: { label: 'Assigned', tone: 'pending' },
  in_progress: { label: 'In progress', tone: 'pending' },
  awaiting_verification: { label: 'Awaiting verification', tone: 'pending' },
  resolved: { label: 'Resolved', tone: 'done' },
};

/** One plain sentence per status, for citizens. */
export const statusDescription: Record<IssueStatus, string> = {
  reported: 'Your report has been received and is waiting to be reviewed.',
  under_review: 'An officer is checking your report.',
  assigned: 'A worker has been assigned to fix this problem.',
  in_progress: 'Work has started at the location.',
  awaiting_verification: 'The work is finished and is being checked before the report is closed.',
  resolved: 'The problem has been fixed and the report is closed.',
};

export const assignmentMeta: Record<AssignmentStatus, { label: string; tone: Tone }> = {
  assigned: { label: 'To do', tone: 'pending' },
  in_progress: { label: 'In progress', tone: 'pending' },
  awaiting_verification: { label: 'Awaiting verification', tone: 'pending' },
  completed: { label: 'Completed', tone: 'done' },
};

export const severityMeta: Record<Severity, { label: string; tone: Tone }> = {
  low: { label: 'Low', tone: 'neutral' },
  medium: { label: 'Medium', tone: 'pending' },
  high: { label: 'High', tone: 'pending' },
  critical: { label: 'Critical', tone: 'critical' },
};

export const categoryLabel: Record<IssueCategory, string> = {
  pothole: 'Pothole',
  road_crack: 'Road crack',
  footpath: 'Broken footpath',
  manhole: 'Open manhole',
  waterlogging: 'Waterlogging',
  garbage: 'Garbage accumulation',
  fallen_tree: 'Fallen tree',
  streetlight: 'Broken streetlight',
  drainage: 'Drainage',
  park: 'Park',
  lake: 'Lake',
  other: 'Other',
};

/** Priority levels shown to users. Derived from AI severity; matches tokens like NS-P1-0101. */
export const priorityMeta: Record<Severity, { code: string; label: string; tone: Tone }> = {
  critical: { code: 'P1', label: 'Critical', tone: 'critical' },
  high: { code: 'P2', label: 'High', tone: 'pending' },
  medium: { code: 'P3', label: 'Medium', tone: 'pending' },
  low: { code: 'P4', label: 'Low', tone: 'neutral' },
};

/** "5 min ago", "3 h ago", "2 d ago", otherwise a calendar date. */
export function formatRelative(iso: string, now: Date = new Date(), language: Language = 'en'): string {
  const minutes = Math.round((now.getTime() - new Date(iso).getTime()) / 60000);
  if (language === 'kn') {
    const relative = new Intl.RelativeTimeFormat('kn-IN', { numeric: 'auto' });
    if (minutes < 1) return relative.format(0, 'second');
    if (minutes < 60) return relative.format(-minutes, 'minute');
    if (minutes < 1440) return relative.format(-Math.round(minutes / 60), 'hour');
    if (minutes < 10080) return relative.format(-Math.round(minutes / 1440), 'day');
    return formatDate(iso, language);
  }
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.round(hours / 24);
  if (days < 7) return `${days} d ago`;
  return formatDate(iso);
}

/** Straight-line distance in km between two coordinates (haversine). */
export function distanceKm(a: { lat: number; lng: number }, b: { lat?: number; lng?: number }): number {
  if (b.lat === undefined || b.lng === undefined) return Infinity;
  const rad = (d: number) => (d * Math.PI) / 180;
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}

/** "450 m away" or "1.3 km away". */
export function formatDistance(km: number): string {
  return km < 1 ? `${Math.max(50, Math.round(km * 20) * 50)} m away` : `${km.toFixed(1)} km away`;
}

/** "Sat 22 Nov, 7:30 AM". */
export function formatEventDate(iso: string, language: Language = 'en'): string {
  const locale = language === 'kn' ? 'kn-IN' : 'en-IN';
  const d = new Date(iso);
  const day = d.toLocaleDateString(locale, { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' });
  const time = d.toLocaleTimeString(locale, { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' });
  return `${day}, ${time.toUpperCase()}`;
}

export function initials(name: string): string {
  return name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}
