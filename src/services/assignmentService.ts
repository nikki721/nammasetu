import type { CivicIssue, User, WorkAssignment } from '../types';
import { blobToDataUrl, type ReportPhoto } from '../utils/image';
import { verifyCompletion } from './completionVerification';
import { dataService } from './dataService';
import { photoStore } from './photoStore';

export class AssignmentError extends Error {}

function save(issue: CivicIssue, assignment: WorkAssignment) {
  try {
    dataService.saveIssueAssignment(issue, assignment);
  } catch {
    throw new AssignmentError('Could not save this change. Check your browser storage and try again.');
  }
}

function changeStatus(issue: CivicIssue, status: CivicIssue['status'], at: string): CivicIssue {
  return {
    ...issue,
    status,
    updatedAt: at,
    statusHistory: [...(issue.statusHistory ?? []), { status, at }],
  };
}

function updateAssignments<T>(update: () => T): Promise<T> {
  if (navigator.locks) return navigator.locks.request('nammasetu:assignments', update);
  return Promise.resolve().then(update);
}

export function assignWorker(issueId: string, workerId: string, notes: string, admin: User | null) {
  return updateAssignments(() => {
    const issue = dataService.issues.getById(issueId);
    const worker = dataService.workers.getById(workerId);
    if (admin?.role !== 'admin' || !issue || !worker || worker.availability === 'offline') {
      throw new AssignmentError('This report or worker is no longer available.');
    }
    const active = dataService.assignments.getAll().some((entry) => entry.issueId === issueId && entry.status !== 'completed');
    if (active || !['reported', 'under_review', 'assigned', 'in_progress'].includes(issue.status)) {
      throw new AssignmentError('This report cannot be assigned in its current state.');
    }
    const now = new Date().toISOString();
    const assignment: WorkAssignment = {
      id: crypto.randomUUID(),
      issueId,
      workerId,
      assignedBy: admin.id,
      assignedAt: now,
      status: 'assigned',
      notes: notes.trim(),
    };
    save({ ...changeStatus(issue, 'assigned', now), departmentId: worker.departmentId }, assignment);
  });
}

function getActiveTask(id: string, user: User | null, expected: 'assigned' | 'in_progress') {
  const assignment = dataService.assignments.getById(id);
  const worker = assignment && dataService.workers.getById(assignment.workerId);
  const issue = assignment && dataService.issues.getById(assignment.issueId);
  if (user?.role !== 'worker' || worker?.userId !== user.id || assignment?.status !== expected || issue?.status !== expected) {
    throw new AssignmentError('This task has changed. Open your tasks to see the latest status.');
  }
  return { assignment, issue };
}

export function startWork(id: string, user: User | null) {
  return updateAssignments(() => {
    const { assignment, issue } = getActiveTask(id, user, 'assigned');
    const now = new Date().toISOString();
    save(changeStatus(issue, 'in_progress', now), { ...assignment, status: 'in_progress', startedAt: now });
  });
}

export async function completeWork(id: string, user: User | null, photo: ReportPhoto) {
  const { issue } = getActiveTask(id, user, 'in_progress');
  const completionVerification = await verifyCompletion(issue, photo.blob);
  const photoId = `completion-${crypto.randomUUID()}`;
  let proof: Pick<CivicIssue, 'completionPhotoId' | 'completionPhotoUrl'>;
  try {
    await photoStore.put(photoId, photo.blob);
    proof = { completionPhotoId: photoId };
    void photoStore.requestPersistence();
  } catch {
    try {
      proof = { completionPhotoUrl: await blobToDataUrl(photo.blob) };
    } catch {
      throw new AssignmentError('Could not save the completion photo. Please try again.');
    }
  }

  try {
    await updateAssignments(() => {
      const { assignment, issue } = getActiveTask(id, user, 'in_progress');
      const now = new Date().toISOString();
      save({ ...changeStatus(issue, 'resolved', now), ...proof, completionVerification }, { ...assignment, status: 'completed', completedAt: now });
    });
  } catch (error) {
    if (proof.completionPhotoId) await photoStore.remove(photoId).catch(() => undefined);
    throw error;
  }
}
