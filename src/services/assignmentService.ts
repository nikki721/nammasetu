import type { CivicIssue, User, WorkAssignment } from '../types';
import { blobToDataUrl, type ReportPhoto } from '../utils/image';
import { verifyCompletion } from './completionVerification';
import { dataService } from './dataService';
import { room } from './shared';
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
  if (navigator.locks) return navigator.locks.request('nammasetu:assignments', async () => update());
  return Promise.resolve().then(update);
}

export function assignWorker(issueId: string, workerId: string, notes: string, admin: User | null) {
  return updateAssignments(() => {
    const issue = dataService.issues.getById(issueId);
    const worker = dataService.workers.getById(workerId);
    if (admin?.role !== 'admin' || !issue || !worker || worker.availability === 'offline') {
      throw new AssignmentError('This report or worker is no longer available.');
    }
    if (issue.recommendationApproval?.departmentId !== worker.departmentId) {
      throw new AssignmentError('Approve the department before assigning a worker.');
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
    if (room) throw new AssignmentError('Could not upload the photo. Try again.');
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
      save({ ...changeStatus(issue, 'awaiting_verification', now), ...proof, completionVerification, repairReview: undefined },
        { ...assignment, status: 'awaiting_verification' });
    });
  } catch (error) {
    if (proof.completionPhotoId) await photoStore.remove(photoId).catch(() => undefined);
    throw error;
  }
}

export function approveDepartment(id: string, departmentId: string, admin: User | null) {
  return updateAssignments(() => {
    const issue = dataService.issues.getById(id);
    if (admin?.role !== 'admin' || !issue || !['reported', 'under_review'].includes(issue.status)
        || !dataService.departments.getById(departmentId)) throw new AssignmentError('Check the report and department.');
    const now = new Date().toISOString();
    dataService.issues.update(id, {
      ...changeStatus(issue, 'under_review', now), departmentId,
      recommendationApproval: { by: admin.id, at: now, departmentId },
    });
    if (dataService.issues.getById(id)?.recommendationApproval?.at !== now) throw new AssignmentError('Could not save approval.');
  });
}

export function reviewRepair(id: string, admin: User | null, reason?: string) {
  return updateAssignments(() => {
    const issue = dataService.issues.getById(id);
    const assignments = dataService.assignments.getAll().filter(a => a.issueId === id);
    // Older demo records marked the assignment completed while the issue was still pending review.
    const assignment = assignments.find(a => a.status === 'awaiting_verification')
      ?? assignments.filter(a => a.status === 'completed').sort((a, b) => b.assignedAt.localeCompare(a.assignedAt))[0];
    if (admin?.role !== 'admin' || issue?.status !== 'awaiting_verification' || !assignment ||
        (reason === undefined && !(issue.completionPhotoId || issue.completionPhotoUrl || assignment.completionPhotoUrl))) {
      throw new AssignmentError('This repair is unavailable for review.');
    }
    const now = new Date().toISOString();
    if (reason !== undefined) {
      if (!reason.trim()) throw new AssignmentError('Explain what needs to be fixed.');
      save({ ...changeStatus(issue, 'in_progress', now), completionPhotoId: undefined, completionPhotoUrl: undefined,
        completionVerification: undefined, repairReview: { by: admin.id, at: now, reason: reason.trim() } },
        { ...assignment, status: 'in_progress', completedAt: undefined, completionPhotoUrl: undefined });
    } else {
      save({ ...changeStatus(issue, 'resolved', now), repairReview: { by: admin.id, at: now } },
        { ...assignment, status: 'completed', completedAt: now });
    }
  });
}
