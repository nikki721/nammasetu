import type { CivicIssue } from '../types';
import { blobToDataUrl, dataUrlToBlob } from '../utils/image';
import { photoStore } from './photoStore';

const unavailable = 'AI verification is unavailable. Try again with the same photo.';
const maxPhotoBytes = 3 * 1024 * 1024;

export class CompletionVerificationError extends Error {
  constructor(message: string, readonly observation?: string) {
    super(message);
  }
}

async function originalPhoto(issue: CivicIssue) {
  const stored = issue.photoId ? await photoStore.get(issue.photoId).catch(() => null) : null;
  try {
    const photo = stored ?? (issue.photoUrl?.startsWith('data:image/') ? dataUrlToBlob(issue.photoUrl) : null);
    if (photo && ['image/jpeg', 'image/png', 'image/webp'].includes(photo.type) && photo.size <= maxPhotoBytes) {
      return await blobToDataUrl(photo);
    }
  } catch {
    // A missing or unreadable original still allows an assessment of the completion photo.
  }
}

export async function verifyCompletion(issue: CivicIssue, photo: Blob) {
  if (photo.size > maxPhotoBytes) {
    throw new CompletionVerificationError('The prepared photo exceeds 3 MB.');
  }
  const [completion, original] = await Promise.all([blobToDataUrl(photo), originalPhoto(issue)]);
  const result: { verdict?: unknown; observation?: unknown; model?: unknown } | null = await fetch('/api/verify-completion', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ category: issue.category, completion, original }),
    signal: AbortSignal.timeout(40000),
  }).then(async response => response.ok ? response.json() : null).catch(() => null);

  if (typeof result?.observation !== 'string' || !result.observation.trim() || result.observation.length > 1000
      || typeof result.model !== 'string' || !result.model) {
    throw new CompletionVerificationError(unavailable);
  }

  const observation = result.observation.trim();
  switch (result.verdict) {
    case 'not_completed':
      throw new CompletionVerificationError('The photo shows the work is still incomplete. Upload a new photo when it is finished.', observation);
    case 'unclear':
      throw new CompletionVerificationError('AI could not verify the repair. Upload a clearer photo of the repaired area.', observation);
    case 'completed':
      return { observation, model: result.model, analyzedAt: new Date().toISOString() };
    default:
      throw new CompletionVerificationError(unavailable);
  }
}
