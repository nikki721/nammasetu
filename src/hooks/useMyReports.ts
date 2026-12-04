import { useMemo } from 'react';
import { buildTimeline, type TimelineStep } from '../services/timeline';
import { dataService } from '../services/dataService';
import type { CivicIssue, Department, WorkAssignment, Worker } from '../types';
import { useDataVersion } from './useDataVersion';
import { useSession } from './useSession';

/** A report together with everything the citizen screens need about it, read from the shared data layer. */
export interface ReportView {
  issue: CivicIssue;
  /** Latest work assignment, if an admin has assigned one. */
  assignment?: WorkAssignment;
  worker?: Worker;
  /** Confirmed department, or the AI-suggested one (then `departmentConfirmed` is false). */
  department?: Department;
  departmentConfirmed: boolean;
  timeline: TimelineStep[];
}

function toView(issue: CivicIssue): ReportView {
  const assignment = dataService.assignments
    .getAll()
    .filter((a) => a.issueId === issue.id)
    .sort((a, b) => b.assignedAt.localeCompare(a.assignedAt))[0];
  const worker = assignment ? dataService.workers.getById(assignment.workerId) : undefined;
  const confirmed = issue.departmentId ? dataService.departments.getById(issue.departmentId) : undefined;
  const suggested = !confirmed && issue.ai?.recommendedDepartmentId ? dataService.departments.getById(issue.ai.recommendedDepartmentId) : undefined;
  const department = confirmed ?? suggested ?? (worker ? dataService.departments.getById(worker.departmentId) : undefined);
  return { issue, assignment, worker, department, departmentConfirmed: !!confirmed, timeline: buildTimeline(issue, assignment, worker, department?.name) };
}

/** All reports of the signed-in citizen, newest submission first. Refreshes when shared data changes. */
export function useMyReports(): ReportView[] {
  const { user } = useSession();
  const version = useDataVersion();
  return useMemo(
    () =>
      dataService.issues
        .getAll()
        .filter((i) => i.reportedBy === user?.id)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .map(toView),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [user?.id, version],
  );
}

/** One report of the signed-in citizen, or undefined if it does not exist or belongs to someone else. */
export function useMyReport(id: string): ReportView | undefined {
  const { user } = useSession();
  const version = useDataVersion();
  return useMemo(() => {
    const issue = dataService.issues.getById(id);
    return issue && user && issue.reportedBy === user.id ? toView(issue) : undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, user?.id, version]);
}
