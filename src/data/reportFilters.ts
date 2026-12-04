import type { IssueStatus } from '../types';

export type ReportFilterId = 'all' | 'pending' | 'assigned' | 'in_progress' | 'awaiting_verification' | 'resolved';

/** Filter tabs on My Reports. `statuses: null` means every status. */
export const reportFilters: Array<{ id: ReportFilterId; label: string; statuses: IssueStatus[] | null; emptyTitle: string; emptyMessage: string }> = [
  { id: 'all', label: 'All', statuses: null, emptyTitle: 'No reports yet', emptyMessage: 'Problems you report will show up here, with their progress.' },
  { id: 'pending', label: 'Pending', statuses: ['reported', 'under_review'], emptyTitle: 'Nothing pending', emptyMessage: 'Reports waiting to be reviewed will appear here.' },
  { id: 'assigned', label: 'Assigned', statuses: ['assigned'], emptyTitle: 'No assigned reports', emptyMessage: 'Reports appear here once a worker has been assigned.' },
  { id: 'in_progress', label: 'In Progress', statuses: ['in_progress'], emptyTitle: 'No work in progress', emptyMessage: 'Reports appear here while work is happening at the location.' },
  { id: 'awaiting_verification', label: 'Awaiting Verification', statuses: ['awaiting_verification'], emptyTitle: 'Nothing awaiting verification', emptyMessage: 'Reports appear here when the work is done and being checked.' },
  { id: 'resolved', label: 'Resolved', statuses: ['resolved'], emptyTitle: 'No resolved reports yet', emptyMessage: 'Fixed problems will appear here.' },
];
