import { dataService } from './dataService';
import type { CivicIssue, WorkAssignment } from '../types';

/**
 * PROTOTYPE ONLY. There are no admin or worker screens yet, so this moves one of the citizen's reports to
 * its next stage by writing to the shared data layer exactly as those screens will. The notification
 * service then creates the notifications by itself; My Reports and the timeline update too.
 * Remove together with `components/citizen/DemoControls.tsx` when real admin and worker flows exist.
 */

/** What `advanceReport` will do for this issue, for the button label. */
export function nextStepLabel(issue: CivicIssue): string {
  if (issue.status === 'reported') return 'An officer verifies the report';
  if (issue.status === 'under_review' && !issue.departmentId) return 'A department is assigned';
  if (issue.status === 'under_review') return 'A worker is assigned';
  if (issue.status === 'assigned') return 'The worker starts the work';
  if (issue.status === 'in_progress') return 'The worker submits a completion photograph';
  if (issue.status === 'awaiting_verification') return 'The report is marked resolved';
  return 'The report is reopened';
}

export function advanceReport(issueId: string): void {
  const issue = dataService.issues.getById(issueId);
  if (!issue) return;
  const now = new Date().toISOString();
  const history = (status: CivicIssue['status'], note?: string) => [...(issue.statusHistory ?? []), { status, at: now, ...(note ? { note } : {}) }];

  switch (issue.status) {
    case 'reported':
      dataService.issues.update(issueId, { status: 'under_review', updatedAt: now, statusHistory: history('under_review') });
      return;
    case 'under_review': {
      if (!issue.departmentId) {
        const suggested = issue.ai?.recommendedDepartmentId;
        const department = dataService.departments.getById(suggested ?? '') ?? dataService.departments.getAll().find((d) => d.categories.includes(issue.ai?.detectedCategory ?? issue.category)) ?? dataService.departments.getAll()[0];
        dataService.issues.update(issueId, { departmentId: department?.id, updatedAt: now });
        return;
      }
      const worker = dataService.workers.getAll().find((w) => w.departmentId === issue.departmentId) ?? dataService.workers.getAll()[0];
      const assignment: WorkAssignment = { id: `a-${Date.now().toString(36)}`, issueId, workerId: worker.id, assignedBy: dataService.getDemoUser('admin')?.id ?? 'u-admin-1', status: 'assigned', assignedAt: now };
      dataService.assignments.add(assignment);
      dataService.issues.update(issueId, { status: 'assigned', updatedAt: now, statusHistory: history('assigned') });
      return;
    }
    case 'assigned':
      latestAssignment(issueId, (a) => dataService.assignments.update(a.id, { status: 'in_progress', startedAt: now }));
      dataService.issues.update(issueId, { status: 'in_progress', updatedAt: now, statusHistory: history('in_progress') });
      return;
    case 'in_progress':
      latestAssignment(issueId, (a) => dataService.assignments.update(a.id, { status: 'completed', completedAt: now }));
      dataService.issues.update(issueId, { status: 'awaiting_verification', updatedAt: now, statusHistory: history('awaiting_verification', 'Photograph of the finished work submitted') });
      return;
    case 'awaiting_verification':
      dataService.issues.update(issueId, { status: 'resolved', updatedAt: now, statusHistory: history('resolved', 'Checked and closed') });
      return;
    case 'resolved':
      dataService.issues.update(issueId, { status: 'under_review', updatedAt: now, statusHistory: history('under_review', 'Reopened: the problem is still there') });
      return;
  }
}

function latestAssignment(issueId: string, fn: (a: WorkAssignment) => void): void {
  const a = dataService.assignments
    .getAll()
    .filter((x) => x.issueId === issueId)
    .sort((x, y) => y.assignedAt.localeCompare(x.assignedAt))[0];
  if (a) fn(a);
}
