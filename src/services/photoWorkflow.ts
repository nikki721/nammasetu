import type { CivicIssue, PhotoClassification } from '../types';
import { categoryLabel } from '../utils';
import { dataUrlToBlob } from '../utils/image';
import { analyzeIssue } from './analysisService';
import { dataService } from './dataService';
import { photoStore } from './photoStore';

export async function classifyReport(issue: CivicIssue, onStep: (completed: number) => void) {
  async function run() {
    const latest = dataService.issues.getById(issue.id);
    if (!latest || latest.reportedBy !== issue.reportedBy) throw new Error('Report not found');
    if (latest.photoClassification) return;
    let photo = latest.photoId ? await photoStore.get(latest.photoId) : null;
    if (!photo && latest.photoUrl?.startsWith('data:image/')) photo = dataUrlToBlob(latest.photoUrl);
    if (!photo) throw new Error('The saved photo is unavailable.');
    onStep(1);
    const response = await fetch('/api/classify', { method: 'POST', body: photo, signal: AbortSignal.timeout(40000) });
    const result = await response.json().catch(() => null);
    if (!response.ok && typeof result?.error === 'string') throw new Error(result.error);
    if (response.status === 404 || response.status === 405 || response.headers.get('content-type')?.includes('text/html')) {
      throw new Error('The photo analysis endpoint is unavailable. Check that the app server is serving /api/classify.');
    }
    if (!response.ok || !result) throw new Error('Photo classification is unavailable. Try again.');
    const { category, observation, model } = result;
    if (typeof category !== 'string' || !(Object.hasOwn(categoryLabel, category) || category === 'no_issue' || category === 'unclear')
      || typeof observation !== 'string' || !observation.trim() || typeof model !== 'string' || !model)
      throw new Error('Gemini returned an invalid classification.');
    onStep(2);
    const current = dataService.issues.getById(issue.id);
    if (!current || current.reportedBy !== latest.reportedBy) throw new Error('Report not found');
    if (current.photoClassification) return;
    const now = new Date();
    const photoClassification: PhotoClassification = { category: result.category, observation, model, analyzedAt: now.toISOString() };
    const detected = photoClassification.category;
    const ai = detected === 'unclear' || detected === 'no_issue' ? undefined :
      analyzeIssue(current, dataService.issues.getAll(), dataService.departments.getAll(), now, { category: detected, observation });
    dataService.issues.update(issue.id, { ai, photoClassification, updatedAt: now.toISOString() });
    if (dataService.issues.getById(issue.id)?.photoClassification?.analyzedAt !== photoClassification.analyzedAt)
      throw new Error('Could not save the analysis on this device.');
  }
  // Recheck the stored result inside the lock if another tab is already analyzing this report.
  if (navigator.locks) await navigator.locks.request('nammasetu-analysis-' + issue.id, run);
  else await run();
}
