import { dataService } from './dataService';
import { photoStore } from './photoStore';
import { dataUrlToBlob } from '../utils/image';

/**
 * One-off, best-effort: reports saved before IndexedDB was used keep their photo as a data URL inside
 * localStorage. Move those into IndexedDB so they stop using up the small localStorage quota.
 * Safe to run on every start: it only touches issues that still have a data-URL `photoUrl`.
 */
export async function migrateLegacyPhotos(): Promise<void> {
  const legacy = dataService.issues.getAll().filter((i) => i.photoUrl?.startsWith('data:') && !i.photoId);
  for (const issue of legacy) {
    try {
      await photoStore.put(issue.id, dataUrlToBlob(issue.photoUrl as string));
      dataService.issues.update(issue.id, { photoId: issue.id, photoUrl: undefined });
    } catch {
      return; // IndexedDB unavailable: leave everything as it was, photos still display from the data URL
    }
  }
}
