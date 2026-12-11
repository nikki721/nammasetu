import { localities } from '../data/localities';
import type { CivicIssue, IssueCategory, IssueLocation, User } from '../types';
import { categoryLabel } from '../utils';
import { blobToDataUrl, type ReportPhoto } from '../utils/image';
import { dataService } from './dataService';
import { photoStore } from './photoStore';

/** What the citizen fills in across the five steps. */
export interface ReportDraft {
  category: IssueCategory | '';
  photo: ReportPhoto | null; // processed image, null until chosen
  locality: string;
  landmark: string;
  /** Set when the simulated GPS button was used. */
  gps: { lat: number; lng: number } | null;
  description: string;
}

export const emptyDraft: ReportDraft = { category: '', photo: null, locality: '', landmark: '', gps: null, description: '' };

export const LIMITS = { localityMin: 2, localityMax: 60, landmarkMin: 3, landmarkMax: 100, descriptionMax: 200 } as const;

export type ReportErrors = Partial<Record<'category' | 'photo' | 'locality' | 'landmark' | 'description', string>>;

/** Validation per step. Returns an empty object when the step is fine. */
export function validateStep(step: number, d: ReportDraft): ReportErrors {
  const e: ReportErrors = {};
  if (step === 1 && !d.category) e.category = 'Please choose what kind of problem this is.';
  if (step === 2 && !d.photo) e.photo = 'Please add a photo of the problem. It helps the team understand what needs fixing.';
  if (step === 3) {
    const locality = d.locality.trim();
    const landmark = d.landmark.trim();
    if (!locality) e.locality = 'Please enter the locality, for example Indiranagar.';
    else if (locality.length < LIMITS.localityMin) e.locality = 'Locality is too short.';
    else if (locality.length > LIMITS.localityMax) e.locality = `Locality must be ${LIMITS.localityMax} characters or fewer.`;
    if (!landmark) e.landmark = 'Please add a landmark so the team can find the spot.';
    else if (landmark.length < LIMITS.landmarkMin) e.landmark = 'Landmark is too short.';
    else if (landmark.length > LIMITS.landmarkMax) e.landmark = `Landmark must be ${LIMITS.landmarkMax} characters or fewer.`;
  }
  if (step === 4 && d.description.trim().length > LIMITS.descriptionMax  ) {
    e.description = `Please keep this under ${LIMITS.descriptionMax} characters.`;
  }
  return e;
}

/** Steps 1 to 4 combined. Returns the first step that has a problem, or null. */
export function firstInvalidStep(d: ReportDraft): number | null {
  for (const step of [1, 2, 3, 4]) if (Object.keys(validateStep(step, d)).length) return step;
  return null;
}

/** Prototype stand-in for GPS: a point close to the citizen's locality centre, after a short delay. */
export function simulateGps(user: User | null): Promise<{ lat: number; lng: number; locality: string }> {
  const base = (user?.area && localities[user.area]) || localities.Indiranagar;
  const jitter = () => (Math.random() - 0.5) * 0.004; // about 200 m
  return new Promise((resolve) =>
    setTimeout(() => resolve({ lat: +(base.lat + jitter()).toFixed(5), lng: +(base.lng + jitter()).toFixed(5), locality: base.name }), 1200),
  );
}

const ID_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no 0/O/1/I, easy to read out over the phone

/** "NS-20261121-K7M2": date plus 4 random characters, regenerated until it is not already used. */
export function generateReportId(existingIds: Set<string>, now: Date = new Date()): string {
  const date = now.toISOString().slice(0, 10).replace(/-/g, '');
  for (let attempt = 0; attempt < 50; attempt++) {
    const bytes = crypto.getRandomValues(new Uint8Array(4));
    const suffix = Array.from(bytes, (b) => ID_ALPHABET[b % ID_ALPHABET.length]).join('');
    const id = `NS-${date}-${suffix}`;
    if (!existingIds.has(id)) return id;
  }
  return `NS-${date}-${Date.now().toString(36).toUpperCase()}`; // practically unreachable
}

export type SubmitResult = { ok: true; issue: CivicIssue } | { ok: false; message: string };

/** Validates everything again, builds the report and saves it through the shared data layer. */
export async function submitReport(draft: ReportDraft, user: User | null): Promise<SubmitResult> {
  if (!user) return { ok: false, message: 'Your session has ended. Please go back to the start and choose a role again.' };
  if (firstInvalidStep(draft) !== null || !draft.category || !draft.photo) return { ok: false, message: 'Some details are missing. Please check the steps and try again.' };

  const locality = draft.locality.trim();
  const landmark = draft.landmark.trim();
  const known = Object.values(localities).find((l) => l.name.toLowerCase() === locality.toLowerCase());
  const fallback = (user.area && localities[user.area]) || localities.Indiranagar;
  const point = draft.gps ?? known ?? fallback; // typed localities we do not know use the citizen's own locality centre for now

  const location: IssueLocation = {
    lat: point.lat,
    lng: point.lng,
    address: `${landmark}, ${known?.name ?? locality}`,
    ward: known?.ward ?? user.ward ?? '',
    locality: known?.name ?? locality,
    landmark,
    source: draft.gps ? 'gps' : 'manual',
  };

  const now = new Date().toISOString();
  const id = generateReportId(new Set(dataService.issues.getAll().map((i) => i.id)));

  // The photo goes to IndexedDB (plenty of room); the issue keeps only its id. If IndexedDB is not
  // available, fall back to a compressed data URL in localStorage so the report is still saved.
  let photoRef: Pick<CivicIssue, 'photoId' | 'photoUrl'>;
  try {
    await photoStore.put(id, draft.photo.blob);
    photoRef = { photoId: id };
    void photoStore.requestPersistence();
  } catch {
    try {
      photoRef = { photoUrl: await blobToDataUrl(draft.photo.blob) };
    } catch {
      return { ok: false, message: 'We could not save your photo. Please try again, or choose a different photo.' };
    }
  }

  const issue: CivicIssue = {
    id,
    title: `${categoryLabel[draft.category]} near ${landmark}`,
    description: draft.description.trim(),
    category: draft.category,
    status: 'reported',
    location,
    reportedBy: user.id,
    ...photoRef,
    statusHistory: [{ status: 'reported', at: now, note: 'Report submitted' }],
    createdAt: now,
    updatedAt: now,
  };

  try {
    dataService.issues.add(issue);
    return { ok: true, issue };
  } catch {
    if (photoRef.photoId) await photoStore.remove(id).catch(() => undefined); // do not leave an orphan photo
    return { ok: false, message: 'We could not save your report because this device is out of storage. Please free up some space and submit again.' };
  }
}