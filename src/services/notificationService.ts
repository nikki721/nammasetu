import { dataService, type DataChange } from './dataService';
import type { CivicIssue, Notification, NotificationEvent, NotificationType, WorkAssignment } from '../types';
import { categoryLabel } from '../utils';

/**
 * Citizen notifications.
 *
 * Two ways in, both end in `publish()`:
 *  1. `start()` subscribes to the shared data layer (`dataService.onChange`) and turns real changes into
 *     events: a new issue, a status change, a department or worker being set, a completion photo.
 *     Admin and worker screens do not call anything here: they just update issues and assignments.
 *  2. `publish(event)` can be called directly by any other source of events (a future backend, push,
 *     websocket). Nothing external is used today: no push API, no email, no SMS.
 *
 * Notifications are stored in the `notifications` collection and shown by the notification centre.
 */

/** An application event about one report. */
export interface AppEvent {
  event: NotificationEvent;
  issueId: string;
  /** ISO time the event happened. Defaults to now. */
  at?: string;
  /** Department id, for `department_assigned`. */
  departmentId?: string;
  /** Worker id, for `worker_assigned`. */
  workerId?: string;
  /** Short reason, for `issue_reopened`. */
  reason?: string;
}

const typeOf: Record<NotificationEvent, NotificationType> = {
  report_submitted: 'issue_update',
  report_verified: 'issue_update',
  department_assigned: 'assignment',
  worker_assigned: 'assignment',
  work_started: 'issue_update',
  completion_photo_submitted: 'issue_update',
  issue_resolved: 'resolution',
  issue_reopened: 'issue_update',
};

/** Title and description for an event. All text lives here. */
export function describeEvent(e: AppEvent, issue: CivicIssue): { title: string; message: string } {
  const what = categoryLabel[issue.category].toLowerCase();
  const where = issue.location.landmark ?? issue.location.address;
  switch (e.event) {
    case 'report_submitted':
      return { title: 'Report submitted', message: `We received your ${what} report near ${where}. You can follow its progress in My Reports.` };
    case 'report_verified':
      return { title: 'Report verified', message: `An officer has checked your ${what} report and it is now under review.` };
    case 'department_assigned': {
      const department = e.departmentId ? dataService.departments.getById(e.departmentId) : undefined;
      return { title: 'Department assigned', message: department ? `Your ${what} report has been sent to ${department.name}.` : `Your ${what} report has been sent to the right department.` };
    }
    case 'worker_assigned': {
      const worker = e.workerId ? dataService.workers.getById(e.workerId) : undefined;
      return { title: 'Worker assigned', message: worker ? `${worker.name} has been assigned to fix your ${what} report.` : `A worker has been assigned to fix your ${what} report.` };
    }
    case 'work_started':
      return { title: 'Work started', message: `Work has started on your ${what} report near ${where}.` };
    case 'completion_photo_submitted':
      return { title: 'Completion photograph submitted', message: 'The worker uploaded a photograph of the finished work. It is being checked before your report is closed.' };
    case 'issue_resolved':
      return { title: 'Issue resolved', message: `Your ${what} report has been resolved. Thank you for helping.` };
    case 'issue_reopened':
      return { title: 'Issue reopened', message: `Your ${what} report was reopened${e.reason ? `: ${e.reason}` : ''}. It will be looked at again.` };
  }
}

/** Creates the notification for an event. Returns it, or undefined if it was skipped (unknown report, or a duplicate). */
export function publish(e: AppEvent): Notification | undefined {
  const issue = dataService.issues.getById(e.issueId);
  if (!issue?.reportedBy) return undefined;

  const at = e.at ?? new Date().toISOString();
  const eventKey = `${e.event}:${e.issueId}:${at}`;
  if (dataService.notifications.getAll().some((n) => n.eventKey === eventKey)) return undefined;

  const { title, message } = describeEvent(e, issue);
  const notification: Notification = {
    id: `n-${at.replace(/\D/g, '')}-${Math.random().toString(36).slice(2, 7)}`,
    userId: issue.reportedBy,
    type: typeOf[e.event],
    event: e.event,
    title,
    message,
    issueId: issue.id,
    read: false,
    createdAt: at,
    eventKey,
  };
  try {
    return dataService.notifications.add(notification);
  } catch {
    return undefined; // storage full: the report itself matters more than its notification
  }
}

/**
 * Turns a change in the shared data into events. Rules (one source per event, so nothing is sent twice):
 *  - issues: new issue → submitted · status → under_review → verified · status → in_progress → started ·
 *    status → awaiting_verification (or `completionPhotoId` newly set) → completion photograph ·
 *    status → resolved → resolved · leaving `resolved` → reopened · `departmentId` newly set → department assigned
 *  - assignments: new assignment, or a different worker → worker assigned
 */
export function eventsFromChange(change: DataChange): AppEvent[] {
  if (change.collection === 'issues') {
    const next = change.next as CivicIssue | undefined;
    const prev = change.prev as CivicIssue | undefined;
    if (!next) return [];
    if (change.op === 'add') return next.status === 'reported' ? [{ event: 'report_submitted', issueId: next.id, at: next.createdAt }] : [];
    if (change.op !== 'update' || !prev) return [];

    const at = next.updatedAt;
    const events: AppEvent[] = [];
    if (!prev.departmentId && next.departmentId) events.push({ event: 'department_assigned', issueId: next.id, at, departmentId: next.departmentId });
    const photoNew = !prev.completionPhotoId && !!next.completionPhotoId;
    if (prev.status !== next.status) {
      if (next.status === 'under_review' && prev.status === 'reported') events.push({ event: 'report_verified', issueId: next.id, at });
      if (next.status === 'in_progress' && prev.status !== 'awaiting_verification') events.push({ event: 'work_started', issueId: next.id, at });
      if (next.status === 'awaiting_verification' && !photoNew) events.push({ event: 'completion_photo_submitted', issueId: next.id, at });
      if (next.status === 'resolved') events.push({ event: 'issue_resolved', issueId: next.id, at });
      if (prev.status === 'resolved') events.push({ event: 'issue_reopened', issueId: next.id, at, reason: [...(next.statusHistory ?? [])].reverse().find((h) => h.status === next.status)?.note?.replace(/^Reopened:\s*/i, '') });
    }
    if (photoNew && next.status !== 'resolved') events.push({ event: 'completion_photo_submitted', issueId: next.id, at });
    return events;
  }

  if (change.collection === 'assignments') {
    const next = change.next as WorkAssignment | undefined;
    const prev = change.prev as WorkAssignment | undefined;
    if (!next) return [];
    if (change.op === 'add' || (change.op === 'update' && prev && prev.workerId !== next.workerId)) {
      return [{ event: 'worker_assigned', issueId: next.issueId, at: next.assignedAt, workerId: next.workerId }];
    }
  }
  return [];
}

let started = false;
let stop: (() => void) | undefined;

export const notificationService = {
  /** Start listening to the shared data layer. Safe to call more than once. */
  start(): void {
    if (started) return;
    started = true;
    stop = dataService.onChange((change) => eventsFromChange(change).forEach(publish));
  },
  /** Only for tests and hot reload. */
  stop(): void {
    stop?.();
    stop = undefined;
    started = false;
  },
  publish,

  markRead(id: string): void {
    const n = dataService.notifications.getById(id);
    if (n && !n.read) dataService.notifications.update(id, { read: true });
  },
  markAllRead(userId: string): void {
    const unread = dataService.notifications.getAll().filter((n) => n.userId === userId && !n.read);
    unread.forEach((n) => dataService.notifications.update(n.id, { read: true }));
  },
};
