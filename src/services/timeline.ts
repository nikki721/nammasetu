import type { CivicIssue, IssueStatus, WorkAssignment, Worker } from '../types';

export type TimelineState = 'done' | 'current' | 'upcoming';

export interface TimelineStep {
  key: string;
  title: string;
  description: string;
  state: TimelineState;
  /** ISO date, when known. */
  at?: string;
  /** Extra note from the status event, e.g. "Lamp replaced". */
  note?: string;
}

/** Status life cycle in order. */
export const STATUS_ORDER: IssueStatus[] = ['reported', 'under_review', 'assigned', 'in_progress', 'awaiting_verification', 'resolved'];

/** Latest recorded event for a status, if the issue keeps a `statusHistory`. */
function eventFor(issue: CivicIssue, status: IssueStatus) {
  return [...(issue.statusHistory ?? [])].reverse().find((e) => e.status === status);
}

/**
 * Builds the full progress timeline of one report. It only reads shared data, so anything an admin or
 * worker later writes (a new `status`, a `statusHistory` event, assignment timestamps) shows up by itself.
 * Dates come from `statusHistory` first, then from the assignment, then (for the current step) `updatedAt`.
 */
export function buildTimeline(issue: CivicIssue, assignment?: WorkAssignment, worker?: Worker, departmentName?: string): TimelineStep[] {
  const current = STATUS_ORDER.indexOf(issue.status);
  const stateOf = (status: IssueStatus): TimelineState => {
    const idx = STATUS_ORDER.indexOf(status);
    if (idx < current || issue.status === 'resolved') return 'done';
    return idx === current ? 'current' : 'upcoming';
  };
  const dateOf = (status: IssueStatus, fallback?: string): string | undefined => {
    const recorded = eventFor(issue, status)?.at;
    if (recorded) return recorded;
    if (fallback) return fallback;
    return STATUS_ORDER.indexOf(status) === current ? issue.updatedAt : undefined;
  };
  const noteOf = (status: IssueStatus) => eventFor(issue, status)?.note;

  const assignee = worker ? `Assigned to ${worker.name}${departmentName ? ` (${departmentName})` : ''}.` : 'A worker is assigned to fix the problem.';

  const steps: TimelineStep[] = [
    { key: 'reported', title: 'Reported', description: 'Your report was received.', state: stateOf('reported'), at: dateOf('reported', issue.createdAt), note: noteOf('reported') },
    {
      key: 'analysis',
      title: 'AI analysis',
      description: issue.photoClassification ? (issue.ai ? 'Photo classified and triage saved.' : 'Photo needs officer review.') : issue.ai ? 'Severity and priority were estimated (simulated analysis).' : 'Not analysed yet.',
      state: issue.ai || issue.photoClassification ? 'done' : 'upcoming',
      at: issue.photoClassification?.analyzedAt ?? issue.ai?.analyzedAt,
    },
    { key: 'under_review', title: 'Under review', description: 'An officer checks the report.', state: stateOf('under_review'), at: dateOf('under_review'), note: noteOf('under_review') },
    { key: 'assigned', title: 'Assigned', description: assignee, state: stateOf('assigned'), at: dateOf('assigned', assignment?.assignedAt), note: noteOf('assigned') },
    { key: 'in_progress', title: 'In progress', description: 'Work starts at the location.', state: stateOf('in_progress'), at: dateOf('in_progress', assignment?.startedAt), note: noteOf('in_progress') },
    {
      key: 'awaiting_verification',
      title: 'Awaiting verification',
      description: 'The work is done and is checked before closing.',
      state: stateOf('awaiting_verification'),
      at: dateOf('awaiting_verification', assignment?.completedAt),
      note: noteOf('awaiting_verification'),
    },
    { key: 'resolved', title: 'Resolved', description: 'The problem is fixed and the report is closed.', state: stateOf('resolved'), at: dateOf('resolved'), note: noteOf('resolved') },
  ];

  if (issue.status === 'resolved' && (issue.completionPhotoId || issue.completionPhotoUrl) && !eventFor(issue, 'awaiting_verification')) {
    steps.splice(steps.findIndex((step) => step.key === 'awaiting_verification'), 1);
  }

  // Steps that have not happened yet never show a date.
  return steps.map((s) => (s.state === 'upcoming' ? { ...s, at: undefined, note: undefined } : s));
}
